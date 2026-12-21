import sqlite3
from contextlib import contextmanager
from datetime import datetime, timezone
from pathlib import Path
from typing import Iterator

SCHEMA = """
CREATE TABLE IF NOT EXISTS leads (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    created_at TEXT    NOT NULL,
    name       TEXT    NOT NULL,
    phone      TEXT    NOT NULL,
    level      TEXT    NOT NULL,
    program    TEXT,
    score      INTEGER,
    message    TEXT,
    lang       TEXT    NOT NULL,
    status     TEXT    NOT NULL DEFAULT 'new'
);
CREATE INDEX IF NOT EXISTS leads_created ON leads(created_at DESC);
CREATE TABLE IF NOT EXISTS site_settings (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    new_year INTEGER NOT NULL CHECK (new_year IN (0, 1))
);
INSERT OR IGNORE INTO site_settings (id, new_year) VALUES (1, 1);
"""

COLUMNS = ("id", "created_at", "name", "phone", "level", "program", "score", "message", "lang", "status")


class Database:
    def __init__(self, path: str):
        self.path = path
        if path != ":memory:":
            Path(path).parent.mkdir(parents=True, exist_ok=True)
        # Для :memory: держим одно соединение, иначе каждая сессия видела бы пустую базу.
        self._mem = sqlite3.connect(path, check_same_thread=False) if path == ":memory:" else None
        with self.conn() as c:
            c.executescript(SCHEMA)

    @contextmanager
    def conn(self) -> Iterator[sqlite3.Connection]:
        c = self._mem or sqlite3.connect(self.path)
        c.row_factory = sqlite3.Row
        try:
            yield c
            c.commit()
        finally:
            if c is not self._mem:
                c.close()

    def new_year_enabled(self) -> bool:
        with self.conn() as c:
            return bool(c.execute("SELECT new_year FROM site_settings WHERE id = 1").fetchone()[0])

    def set_new_year(self, enabled: bool) -> None:
        with self.conn() as c:
            c.execute("UPDATE site_settings SET new_year = ? WHERE id = 1", (enabled,))

    def add_lead(self, data: dict) -> dict:
        row = {**data, "created_at": datetime.now(timezone.utc).isoformat(timespec="seconds"), "status": "new"}
        with self.conn() as c:
            cur = c.execute(
                "INSERT INTO leads (created_at, name, phone, level, program, score, message, lang, status) "
                "VALUES (:created_at, :name, :phone, :level, :program, :score, :message, :lang, :status)",
                row,
            )
            row["id"] = cur.lastrowid
        return {k: row.get(k) for k in COLUMNS}

    def list_leads(self, status: str | None = None, limit: int = 500) -> list[dict]:
        q, args = "SELECT * FROM leads", []
        if status:
            q += " WHERE status = ?"
            args.append(status)
        q += " ORDER BY id DESC LIMIT ?"
        args.append(limit)
        with self.conn() as c:
            return [dict(r) for r in c.execute(q, args)]

    def set_status(self, lead_id: int, status: str) -> dict | None:
        with self.conn() as c:
            c.execute("UPDATE leads SET status = ? WHERE id = ?", (status, lead_id))
            r = c.execute("SELECT * FROM leads WHERE id = ?", (lead_id,)).fetchone()
            return dict(r) if r else None
