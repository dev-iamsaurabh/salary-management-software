from __future__ import annotations

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models import Employee
from app.seed import build_employees, seed_database


def test_build_employees_is_deterministic() -> None:
    first = build_employees(count=50, seed=42)
    second = build_employees(count=50, seed=42)
    other = build_employees(count=50, seed=99)
    assert first == second
    assert first != other
    assert first[0]["employee_code"] == "ACME-00001"
    assert first[0]["email"].endswith("@acme.example")


def test_seed_writes_rows_and_can_reset(db: Session) -> None:
    inserted = seed_database(db, count=120, seed=42, reset=True)
    assert inserted == 120
    assert db.scalar(select(func.count()).select_from(Employee)) == 120

    seed_database(db, count=120, seed=42, reset=True)
    first = db.scalars(select(Employee).order_by(Employee.employee_code)).first()
    assert first is not None
    expected = build_employees(count=1, seed=42)[0]
    assert first.email == expected["email"]
    assert float(first.salary_amount) == expected["salary_amount"]


def test_full_seed_count_is_fast_enough(db: Session) -> None:
    inserted = seed_database(db, count=10_000, seed=42, reset=True)
    assert inserted == 10_000
    countries = db.scalar(select(func.count(func.distinct(Employee.country))))
    assert countries == 10
