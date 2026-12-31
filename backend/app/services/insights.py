from __future__ import annotations

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.fx import usd_sql_expression
from app.models import Employee

DISTRIBUTION_BANDS: tuple[tuple[str, float, float | None], ...] = (
    ("Under $40k", 0, 40_000),
    ("$40k–$70k", 40_000, 70_000),
    ("$70k–$100k", 70_000, 100_000),
    ("$100k–$140k", 100_000, 140_000),
    ("$140k–$180k", 140_000, 180_000),
    ("$180k+", 180_000, None),
)


def _round(value: float | None) -> float:
    return round(float(value or 0), 2)


def _median(db: Session, salary_expr, *filters) -> float:
    ranked = select(
        salary_expr.label("salary"),
        func.row_number().over(order_by=salary_expr).label("rn"),
        func.count().over().label("cnt"),
    )
    if filters:
        ranked = ranked.where(*filters)
    subq = ranked.subquery()
    value = db.scalar(
        select(func.avg(subq.c.salary)).where(
            subq.c.rn * 2 >= subq.c.cnt,
            subq.c.rn * 2 <= subq.c.cnt + 2,
        )
    )
    return _round(value)


def _median_grouped(
    db: Session, group_column, salary_expr, *filters
) -> dict[str, float]:
    ranked = select(
        group_column.label("grp"),
        salary_expr.label("salary"),
        func.row_number()
        .over(partition_by=group_column, order_by=salary_expr)
        .label("rn"),
        func.count().over(partition_by=group_column).label("cnt"),
    )
    if filters:
        ranked = ranked.where(*filters)
    subq = ranked.subquery()
    rows = db.execute(
        select(subq.c.grp, func.avg(subq.c.salary))
        .where(
            subq.c.rn * 2 >= subq.c.cnt,
            subq.c.rn * 2 <= subq.c.cnt + 2,
        )
        .group_by(subq.c.grp)
    ).all()
    return {str(group): _round(median) for group, median in rows}


def overview(db: Session) -> dict:
    usd = usd_sql_expression(Employee.salary_amount, Employee.currency)
    headcount = db.scalar(select(func.count()).select_from(Employee)) or 0
    country_count = db.scalar(select(func.count(func.distinct(Employee.country)))) or 0
    department_count = db.scalar(select(func.count(func.distinct(Employee.department)))) or 0
    avg_usd = db.scalar(select(func.avg(usd))) if headcount else 0
    return {
        "headcount": headcount,
        "country_count": country_count,
        "department_count": department_count,
        "median_salary_usd": _median(db, usd) if headcount else 0,
        "avg_salary_usd": _round(avg_usd),
    }


def by_country(db: Session) -> list[dict]:
    rows = db.execute(
        select(
            Employee.country,
            Employee.currency,
            func.count().label("headcount"),
            func.min(Employee.salary_amount),
            func.max(Employee.salary_amount),
            func.avg(Employee.salary_amount),
        )
        .group_by(Employee.country, Employee.currency)
        .order_by(Employee.country)
    ).all()
    medians = _median_grouped(db, Employee.country, Employee.salary_amount)
    return [
        {
            "country": country,
            "currency": currency,
            "headcount": headcount,
            "min_salary": _round(min_salary),
            "max_salary": _round(max_salary),
            "avg_salary": _round(avg_salary),
            "median_salary": medians.get(country, 0),
        }
        for country, currency, headcount, min_salary, max_salary, avg_salary in rows
    ]


def by_department(db: Session) -> list[dict]:
    usd = usd_sql_expression(Employee.salary_amount, Employee.currency)
    rows = db.execute(
        select(
            Employee.department,
            func.count().label("headcount"),
            func.min(usd),
            func.max(usd),
            func.avg(usd),
        )
        .group_by(Employee.department)
        .order_by(Employee.department)
    ).all()
    medians = _median_grouped(db, Employee.department, usd)
    return [
        {
            "department": department,
            "currency": "USD",
            "headcount": headcount,
            "min_salary": _round(min_salary),
            "max_salary": _round(max_salary),
            "avg_salary": _round(avg_salary),
            "median_salary": medians.get(department, 0),
        }
        for department, headcount, min_salary, max_salary, avg_salary in rows
    ]


def by_job_title(db: Session, country: str | None = None) -> list[dict]:
    if country:
        salary_expr = Employee.salary_amount
        currency_expr = func.min(Employee.currency)
        rows_stmt = (
            select(
                Employee.job_title,
                currency_expr,
                func.count(),
                func.min(salary_expr),
                func.max(salary_expr),
                func.avg(salary_expr),
            )
            .where(Employee.country == country)
            .group_by(Employee.job_title)
            .order_by(Employee.job_title)
        )
        medians = _median_grouped(
            db, Employee.job_title, salary_expr, Employee.country == country
        )
        currency_default = None
    else:
        salary_expr = usd_sql_expression(Employee.salary_amount, Employee.currency)
        rows_stmt = (
            select(
                Employee.job_title,
                func.count(),
                func.min(salary_expr),
                func.max(salary_expr),
                func.avg(salary_expr),
            )
            .group_by(Employee.job_title)
            .order_by(Employee.job_title)
        )
        medians = _median_grouped(db, Employee.job_title, salary_expr)
        currency_default = "USD"

    rows = db.execute(rows_stmt).all()
    results = []
    for row in rows:
        if country:
            job_title, currency, headcount, min_salary, max_salary, avg_salary = row
        else:
            job_title, headcount, min_salary, max_salary, avg_salary = row
            currency = currency_default
        results.append(
            {
                "job_title": job_title,
                "country": country,
                "currency": currency,
                "headcount": headcount,
                "min_salary": _round(min_salary),
                "max_salary": _round(max_salary),
                "avg_salary": _round(avg_salary),
                "median_salary": medians.get(job_title, 0),
            }
        )
    return results


def distribution(db: Session) -> list[dict]:
    usd = usd_sql_expression(Employee.salary_amount, Employee.currency)
    buckets = []
    for label, min_usd, max_usd in DISTRIBUTION_BANDS:
        stmt = select(func.count()).select_from(Employee).where(usd >= min_usd)
        if max_usd is not None:
            stmt = stmt.where(usd < max_usd)
        buckets.append(
            {
                "label": label,
                "min_usd": min_usd,
                "max_usd": max_usd,
                "headcount": db.scalar(stmt) or 0,
            }
        )
    return buckets


def roles(db: Session, limit: int = 5) -> tuple[list[dict], list[dict]]:
    usd = usd_sql_expression(Employee.salary_amount, Employee.currency)
    rows = db.execute(
        select(
            Employee.job_title,
            func.count(),
            func.avg(usd),
        )
        .group_by(Employee.job_title)
        .order_by(func.avg(usd).desc())
    ).all()
    medians = _median_grouped(db, Employee.job_title, usd)
    ranked = [
        {
            "job_title": job_title,
            "headcount": headcount,
            "avg_salary_usd": _round(avg_salary),
            "median_salary_usd": medians.get(job_title, 0),
        }
        for job_title, headcount, avg_salary in rows
    ]
    highest = ranked[:limit]
    lowest = list(reversed(ranked[-limit:])) if ranked else []
    return highest, lowest
