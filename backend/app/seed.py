from __future__ import annotations

import random
from datetime import date, timedelta

from sqlalchemy import delete, func, select
from sqlalchemy.orm import Session

from app.constants import (
    COUNTRY_CURRENCY,
    COUNTRY_PAY_MULTIPLIER,
    DEPARTMENTS,
    FX_TO_USD,
    JOB_TITLES_BY_DEPARTMENT,
    SEED_EMPLOYEE_COUNT,
    SEED_RNG_SEED,
    TITLE_USD_MIDPOINT,
)
from app.db import SessionLocal, init_db
from app.models import Employee

FIRST_NAMES = (
    "Aarav", "Ada", "Amelia", "Anika", "Arjun", "Ava", "Ben", "Camila", "Chen",
    "Diego", "Elena", "Emma", "Fatima", "Felix", "Grace", "Hiro", "Isha", "James",
    "Jia", "Kenji", "Lara", "Liam", "Lucia", "Mateo", "Maya", "Mei", "Noah",
    "Omar", "Priya", "Rosa", "Samir", "Sofia", "Theo", "Uma", "Victor", "Yara",
)
LAST_NAMES = (
    "Almeida", "Andersen", "Baker", "Berg", "Chen", "Costa", "Dubois", "Fischer",
    "Garcia", "Hansen", "Ibrahim", "Ivanov", "Johansson", "Khan", "Kim", "Kowalski",
    "Lopez", "Martin", "Nakamura", "Nguyen", "Okafor", "Patel", "Rossi", "Silva",
    "Singh", "Schmidt", "Tanaka", "Vargas", "Williams", "Zhang",
)

# Headcount weights so Engineering is the largest org, matching a typical ACME shape.
DEPARTMENT_WEIGHTS = {
    "Engineering": 28,
    "Sales": 14,
    "Customer Success": 12,
    "Operations": 10,
    "Product": 8,
    "Marketing": 8,
    "Finance": 7,
    "Design": 5,
    "Human Resources": 4,
    "Legal": 4,
}

COUNTRY_WEIGHTS = {
    "United States": 28,
    "India": 22,
    "United Kingdom": 10,
    "Germany": 9,
    "Canada": 8,
    "Australia": 6,
    "Netherlands": 5,
    "Singapore": 5,
    "Brazil": 4,
    "Japan": 3,
}


def _choice(rng: random.Random, weights: dict[str, int]) -> str:
    labels = list(weights)
    return rng.choices(labels, weights=[weights[label] for label in labels], k=1)[0]


def _local_salary(rng: random.Random, country: str, title: str) -> tuple[float, str]:
    currency = COUNTRY_CURRENCY[country]
    usd_mid = TITLE_USD_MIDPOINT[title] * COUNTRY_PAY_MULTIPLIER[country]
    jitter = rng.uniform(0.88, 1.14)
    usd_amount = usd_mid * jitter
    local = usd_amount / FX_TO_USD[currency]
    # Keep yen and rupees in whole units; others to 2 decimals.
    if currency in {"JPY", "INR"}:
        return float(round(local)), currency
    return round(local, 2), currency


def build_employees(count: int = SEED_EMPLOYEE_COUNT, seed: int = SEED_RNG_SEED) -> list[dict]:
    rng = random.Random(seed)
    start = date(2012, 1, 1)
    span_days = (date(2025, 12, 1) - start).days
    rows: list[dict] = []
    for index in range(1, count + 1):
        country = _choice(rng, COUNTRY_WEIGHTS)
        department = _choice(rng, DEPARTMENT_WEIGHTS)
        title = rng.choice(JOB_TITLES_BY_DEPARTMENT[department])
        first = rng.choice(FIRST_NAMES)
        last = rng.choice(LAST_NAMES)
        salary, currency = _local_salary(rng, country, title)
        hire = start + timedelta(days=rng.randint(0, span_days))
        rows.append(
            {
                "employee_code": f"ACME-{index:05d}",
                "first_name": first,
                "last_name": last,
                "email": f"{first}.{last}.{index}@acme.example".lower(),
                "country": country,
                "department": department,
                "job_title": title,
                "hire_date": hire,
                "salary_amount": salary,
                "currency": currency,
            }
        )
    return rows


def seed_database(
    db: Session | None = None,
    *,
    count: int = SEED_EMPLOYEE_COUNT,
    seed: int = SEED_RNG_SEED,
    reset: bool = True,
) -> int:
    owns_session = db is None
    if owns_session:
        init_db()
        db = SessionLocal()
    assert db is not None
    try:
        if reset:
            db.execute(delete(Employee))
            db.commit()
        elif (db.scalar(select(func.count()).select_from(Employee)) or 0) > 0:
            return db.scalar(select(func.count()).select_from(Employee)) or 0

        rows = build_employees(count=count, seed=seed)
        db.bulk_insert_mappings(Employee, rows)
        db.commit()
        return count
    finally:
        if owns_session:
            db.close()
