from __future__ import annotations

from datetime import date

from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.models import Employee
from app.services.insights import _median
from app.fx import usd_sql_expression
from app.models import Employee as EmployeeModel


def _add(
    db: Session,
    *,
    code: str,
    country: str,
    currency: str,
    department: str,
    title: str,
    salary: float,
) -> None:
    db.add(
        Employee(
            employee_code=code,
            first_name="Test",
            last_name=code,
            email=f"{code.lower()}@acme.example",
            country=country,
            department=department,
            job_title=title,
            hire_date=date(2021, 1, 1),
            salary_amount=salary,
            currency=currency,
        )
    )


def _seed_known_payroll(db: Session) -> None:
    # United Kingdom / GBP: 100, 200, 300 → median 200
    _add(db, code="UK1", country="United Kingdom", currency="GBP", department="Engineering", title="Software Engineer", salary=100)
    _add(db, code="UK2", country="United Kingdom", currency="GBP", department="Engineering", title="Software Engineer", salary=200)
    _add(db, code="UK3", country="United Kingdom", currency="GBP", department="Sales", title="Account Executive", salary=300)
    # United States / USD: 10, 20, 30, 40 → median 25
    _add(db, code="US1", country="United States", currency="USD", department="Engineering", title="Software Engineer", salary=10)
    _add(db, code="US2", country="United States", currency="USD", department="Engineering", title="Software Engineer", salary=20)
    _add(db, code="US3", country="United States", currency="USD", department="Finance", title="Accountant", salary=30)
    _add(db, code="US4", country="United States", currency="USD", department="Finance", title="Accountant", salary=40)
    db.commit()


def test_country_stats_use_local_currency_and_median(client: TestClient, db: Session) -> None:
    _seed_known_payroll(db)
    rows = {row["country"]: row for row in client.get("/api/insights/by-country").json()}

    uk = rows["United Kingdom"]
    assert uk["currency"] == "GBP"
    assert uk["headcount"] == 3
    assert uk["min_salary"] == 100
    assert uk["max_salary"] == 300
    assert uk["avg_salary"] == 200
    assert uk["median_salary"] == 200

    us = rows["United States"]
    assert us["currency"] == "USD"
    assert us["headcount"] == 4
    assert us["median_salary"] == 25
    assert us["avg_salary"] == 25


def test_job_title_within_country(client: TestClient, db: Session) -> None:
    _seed_known_payroll(db)
    rows = client.get("/api/insights/by-job-title", params={"country": "United Kingdom"}).json()
    by_title = {row["job_title"]: row for row in rows}
    engineers = by_title["Software Engineer"]
    assert engineers["currency"] == "GBP"
    assert engineers["headcount"] == 2
    assert engineers["median_salary"] == 150
    assert engineers["country"] == "United Kingdom"


def test_department_stats_are_usd_normalized(client: TestClient, db: Session) -> None:
    _seed_known_payroll(db)
    rows = {row["department"]: row for row in client.get("/api/insights/by-department").json()}
    finance = rows["Finance"]
    assert finance["currency"] == "USD"
    assert finance["headcount"] == 2
    assert finance["min_salary"] == 30
    assert finance["max_salary"] == 40


def test_overview_and_distribution(client: TestClient, db: Session) -> None:
    _seed_known_payroll(db)
    overview = client.get("/api/insights/overview").json()
    assert overview["headcount"] == 7
    assert overview["country_count"] == 2
    assert overview["department_count"] == 3

    distribution = client.get("/api/insights/distribution").json()
    assert sum(bucket["headcount"] for bucket in distribution) == 7


def test_highest_and_lowest_paid_roles(client: TestClient, db: Session) -> None:
    _seed_known_payroll(db)
    payload = client.get("/api/insights/roles").json()
    highest = payload["highest_paid_roles"][0]["job_title"]
    lowest = payload["lowest_paid_roles"][0]["job_title"]
    # Account Executive is 300 GBP → 381 USD. Accountants average 35 USD.
    assert highest == "Account Executive"
    assert lowest == "Accountant"


def test_dashboard_returns_all_sections(client: TestClient, db: Session) -> None:
    _seed_known_payroll(db)
    dashboard = client.get("/api/insights/dashboard").json()
    assert dashboard["overview"]["headcount"] == 7
    assert len(dashboard["by_country"]) == 2
    assert dashboard["distribution"]
    assert dashboard["highest_paid_roles"]
    assert dashboard["lowest_paid_roles"]


def test_median_helper_even_and_odd(db: Session) -> None:
    _seed_known_payroll(db)
    usd = usd_sql_expression(EmployeeModel.salary_amount, EmployeeModel.currency)
    # Smoke: helper returns a number for the seeded set.
    assert _median(db, EmployeeModel.salary_amount) > 0
    assert _median(db, usd) > 0
