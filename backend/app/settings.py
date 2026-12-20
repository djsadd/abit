import os
from dataclasses import dataclass, field


def _list(name: str, default: str) -> list[str]:
    return [x.strip() for x in os.getenv(name, default).split(",") if x.strip()]


@dataclass(frozen=True)
class Settings:
    db_path: str = field(default_factory=lambda: os.getenv("DB_PATH", "data/abit.db"))
    # Пустой токен — админка выключена.
    admin_token: str = field(default_factory=lambda: os.getenv("ADMIN_TOKEN", ""))
    cors_origins: list[str] = field(default_factory=lambda: _list("CORS_ORIGINS", "http://localhost:5173"))
    # Сколько заявок можно отправить с одного IP за окно.
    lead_limit: int = field(default_factory=lambda: int(os.getenv("LEAD_LIMIT", "5")))
    lead_window_sec: int = field(default_factory=lambda: int(os.getenv("LEAD_WINDOW_SEC", "600")))


def get_settings() -> Settings:
    return Settings()
