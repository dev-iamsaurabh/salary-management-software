from __future__ import annotations

from collections.abc import Generator

import pytest
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.db import SessionLocal, configure_database, get_db, init_db
from app.main import app
from app.models import Employee


@pytest.fixture()
def db_url(tmp_path) -> str:
    return f"sqlite:///{tmp_path / 'test.db'}"


@pytest.fixture()
def db(db_url: str) -> Generator[Session, None, None]:
    configure_database(db_url)
    init_db()
    session = SessionLocal()
    try:
        yield session
    finally:
        session.close()


@pytest.fixture()
def client(db: Session) -> Generator[TestClient, None, None]:
    def _override_db() -> Generator[Session, None, None]:
        try:
            yield db
        finally:
            pass

    app.dependency_overrides[get_db] = _override_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()


def make_employee(**overrides) -> Employee:
    values = {
        "employee_code": "ACME-00001",
        "first_name": "Ada",
        "last_name": "Lovelace",
        "email": "ada.lovelace@acme.example",
        "country": "United Kingdom",
        "department": "Engineering",
        "job_title": "Staff Engineer",
        "hire_date": __import__("datetime").date(2019, 4, 1),
        "salary_amount": 120000,
        "currency": "GBP",
    }
    values.update(overrides)
    return Employee(**values)
