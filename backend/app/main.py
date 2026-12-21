import secrets
import time
from collections import defaultdict, deque

from fastapi import Depends, FastAPI, Header, HTTPException, Query, Request, status
from fastapi.middleware.cors import CORSMiddleware

from . import content
from .db import Database
from .schemas import HolidaySettings, Lead, LeadIn, Level, Program, Status, StatusIn
from .settings import Settings, get_settings


class RateLimiter:
    """Простой лимит заявок по IP в памяти процесса."""

    def __init__(self, limit: int, window: int):
        self.limit, self.window = limit, window
        self.hits: dict[str, deque[float]] = defaultdict(deque)

    def allow(self, key: str) -> bool:
        now = time.monotonic()
        q = self.hits[key]
        while q and now - q[0] > self.window:
            q.popleft()
        if len(q) >= self.limit:
            return False
        q.append(now)
        return True


def create_app(settings: Settings | None = None) -> FastAPI:
    settings = settings or get_settings()
    db = Database(settings.db_path)
    limiter = RateLimiter(settings.lead_limit, settings.lead_window_sec)

    app = FastAPI(title="TAU Abiturient API", version="1.0.0", docs_url="/api/docs", openapi_url="/api/openapi.json")
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_methods=["GET", "POST", "PATCH"],
        allow_headers=["Content-Type", "X-Admin-Token"],
    )

    def require_admin(x_admin_token: str = Header("")) -> None:
        if not settings.admin_token:
            raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, "Admin is disabled: set ADMIN_TOKEN")
        if not secrets.compare_digest(x_admin_token, settings.admin_token):
            raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Invalid admin token")

    def client_ip(request: Request) -> str:
        # nginx кладёт реальный IP в X-Real-IP; без прокси берём адрес соединения.
        return request.headers.get("x-real-ip") or (request.client.host if request.client else "unknown")

    @app.get("/api/health")
    def health() -> dict:
        return {"status": "ok"}

    @app.get("/api/holiday")
    def holiday() -> HolidaySettings:
        return HolidaySettings(new_year=db.new_year_enabled())

    @app.patch("/api/holiday", dependencies=[Depends(require_admin)])
    def update_holiday(body: HolidaySettings) -> HolidaySettings:
        db.set_new_year(body.new_year)
        return body

    @app.get("/api/content")
    def get_content() -> dict:
        """Всё, что нужно лендингу, одним запросом."""
        return {
            "fields": content.FIELDS,
            "programs": content.PROGRAMS,
            "rules": content.RULES,
            "facts": content.FACTS,
            "steps": content.STEPS,
            "grants": content.GRANTS,
            "docs": content.DOCS,
            "dorms": content.DORMS,
            "why": content.WHY,
            "contacts": content.CONTACTS,
            "quiz": content.QUIZ,
            "new_year": db.new_year_enabled(),
        }

    @app.get("/api/programs", response_model=list[Program])
    def get_programs(level: Level = "bachelor", field: str | None = None, max_score: int | None = None) -> list[dict]:
        items = content.PROGRAMS[level]
        if field:
            items = [p for p in items if p["field"] == field]
        if max_score is not None:
            items = [p for p in items if p["paid"] is not None and max_score >= p["paid"]]
        return items

    @app.get("/api/programs/{level}/{slug}", response_model=Program)
    def get_program(level: Level, slug: str) -> dict:
        for p in content.PROGRAMS[level]:
            if p["slug"] == slug:
                return p
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Program not found")

    @app.post("/api/leads", status_code=status.HTTP_201_CREATED)
    def create_lead(lead: LeadIn, request: Request) -> dict:
        if lead.website:  # бот заполнил скрытое поле — делаем вид, что всё хорошо
            return {"ok": True}
        if not limiter.allow(client_ip(request)):
            raise HTTPException(status.HTTP_429_TOO_MANY_REQUESTS, "Too many requests")
        saved = db.add_lead(lead.model_dump(exclude={"website"}))
        return {"ok": True, "id": saved["id"]}

    @app.get("/api/leads", response_model=list[Lead], dependencies=[Depends(require_admin)])
    def list_leads(status_: Status | None = Query(None, alias="status")) -> list[dict]:
        return db.list_leads(status_)

    @app.patch("/api/leads/{lead_id}", response_model=Lead, dependencies=[Depends(require_admin)])
    def update_lead(lead_id: int, body: StatusIn) -> dict:
        row = db.set_status(lead_id, body.status)
        if not row:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Lead not found")
        return row

    return app


app = create_app()
