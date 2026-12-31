from __future__ import annotations

from pathlib import Path

from app.bootstrap import storage_mode
from app.config import sqlalchemy_url


def test_storage_mode_defaults_to_sqlite(monkeypatch) -> None:
    monkeypatch.delenv("DATABASE_URL", raising=False)
    monkeypatch.delenv("VERCEL", raising=False)
    assert storage_mode() == "sqlite"


def test_storage_mode_postgres_when_database_url_set(monkeypatch) -> None:
    monkeypatch.setenv("DATABASE_URL", "postgresql://example")
    assert storage_mode() == "postgres"


def test_vercel_sqlite_url_uses_tmp(monkeypatch) -> None:
    monkeypatch.delenv("DATABASE_URL", raising=False)
    monkeypatch.delenv("SQLITE_PATH", raising=False)
    monkeypatch.setenv("VERCEL", "1")
    assert sqlalchemy_url() == "sqlite:////tmp/acme-salary.db"


def test_seed_snapshot_path_is_under_backend_data() -> None:
    from app.config import SEEDED_SQLITE_PATH

    assert SEEDED_SQLITE_PATH.name == "salary.seed.db"
    assert Path("data") in SEEDED_SQLITE_PATH.parents or SEEDED_SQLITE_PATH.parent.name == "data"
