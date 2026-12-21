import os

os.environ.setdefault("DB_PATH", ":memory:")

import pytest
from fastapi.testclient import TestClient

from app.main import create_app
from app.settings import Settings

TOKEN = "test-token"


@pytest.fixture
def client() -> TestClient:
    s = Settings(db_path=":memory:", admin_token=TOKEN, cors_origins=["*"], lead_limit=3, lead_window_sec=600)
    return TestClient(create_app(s))


def lead(**kw):
    return {"name": "Айгерим", "phone": "+7 702 123 45 67", "level": "bachelor", "lang": "kk", **kw}


def test_health(client):
    assert client.get("/api/health").json() == {"status": "ok"}


def test_holiday_requires_admin_and_boolean(client):
    body = {"new_year": False}
    assert client.patch("/api/holiday", json=body).status_code == 401
    assert client.patch("/api/holiday", json=body, headers={"X-Admin-Token": "wrong"}).status_code == 401
    assert client.patch("/api/holiday", json={"new_year": "false"}, headers={"X-Admin-Token": TOKEN}).status_code == 422
    assert client.get("/api/holiday").json() == {"new_year": True}


def test_holiday_survives_restart(tmp_path):
    settings = Settings(db_path=str(tmp_path / "test.db"), admin_token=TOKEN)
    headers = {"X-Admin-Token": TOKEN}
    for enabled in (False, True):
        body = {"new_year": enabled}
        client = TestClient(create_app(settings))
        assert client.patch("/api/holiday", json=body, headers=headers).json() == body
        restarted = TestClient(create_app(settings))
        assert restarted.get("/api/holiday").json() == body
        assert restarted.get("/api/content").json()["new_year"] is enabled


def test_content_has_all_sections_in_three_languages(client):
    data = client.get("/api/content").json()
    for key in ("fields", "programs", "rules", "facts", "steps", "grants", "docs", "dorms", "why", "contacts", "quiz"):
        assert key in data
    assert len(data["programs"]["bachelor"]) == 21
    for p in data["programs"]["bachelor"]:
        assert set(p["name"]) == {"ru", "kk", "en"}
        assert p["field"] in data["fields"]
        assert p["price"] and p["paid"]
    assert len(data["quiz"]) == 5


def test_programs_filter_by_score(client):
    all_b = client.get("/api/programs", params={"level": "bachelor"}).json()
    low = client.get("/api/programs", params={"level": "bachelor", "max_score": 60}).json()
    assert len(all_b) == 21
    # Юридические программы требуют 75, остальные — 55
    assert all(p["field"] != "law" for p in low)
    assert len(low) == 21 - 4


def test_lead_created_and_phone_normalized(client):
    r = client.post("/api/leads", json=lead(phone="8 (702) 123-45-67", score=112))
    assert r.status_code == 201
    rows = client.get("/api/leads", headers={"X-Admin-Token": TOKEN}).json()
    assert rows[0]["phone"] == "+77021234567"
    assert rows[0]["score"] == 112
    assert rows[0]["status"] == "new"


@pytest.mark.parametrize("phone", ["123", "+1 202 555 0100", "abcdefghijk"])
def test_lead_rejects_bad_phone(client, phone):
    assert client.post("/api/leads", json=lead(phone=phone)).status_code == 422


def test_lead_rejects_bad_score_and_name(client):
    assert client.post("/api/leads", json=lead(score=141)).status_code == 422
    assert client.post("/api/leads", json=lead(name="A")).status_code == 422


def test_honeypot_is_silently_dropped(client):
    r = client.post("/api/leads", json=lead(website="http://spam"))
    assert r.status_code == 201
    assert client.get("/api/leads", headers={"X-Admin-Token": TOKEN}).json() == []


def test_rate_limit(client):
    for _ in range(3):
        assert client.post("/api/leads", json=lead()).status_code == 201
    assert client.post("/api/leads", json=lead()).status_code == 429


def test_admin_requires_token(client):
    assert client.get("/api/leads").status_code == 401
    assert client.get("/api/leads", headers={"X-Admin-Token": "wrong"}).status_code == 401


def test_admin_disabled_without_token():
    c = TestClient(create_app(Settings(db_path=":memory:", admin_token="")))
    assert c.get("/api/leads", headers={"X-Admin-Token": ""}).status_code == 503


def test_update_status_and_filter(client):
    lead_id = client.post("/api/leads", json=lead()).json()["id"]
    h = {"X-Admin-Token": TOKEN}
    r = client.patch(f"/api/leads/{lead_id}", json={"status": "done"}, headers=h)
    assert r.json()["status"] == "done"
    assert len(client.get("/api/leads", params={"status": "done"}, headers=h).json()) == 1
    assert client.get("/api/leads", params={"status": "new"}, headers=h).json() == []
    assert client.patch("/api/leads/999", json={"status": "done"}, headers=h).status_code == 404


def test_program_slugs_unique_and_lookup(client):
    data = client.get("/api/content").json()
    for level, items in data["programs"].items():
        slugs = [p["slug"] for p in items]
        assert len(slugs) == len(set(slugs)), level
    r = client.get("/api/programs/bachelor/information-systems")
    assert r.status_code == 200 and r.json()["code"] == "6B06101"
    assert client.get("/api/programs/bachelor/nope").status_code == 404
