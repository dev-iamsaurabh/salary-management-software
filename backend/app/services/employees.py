from __future__ import annotations

from math import ceil

from sqlalchemy import Select, func, or_, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.constants import DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE, SORTABLE_FIELDS
from app.models import Employee
from app.schemas import EmployeeCreate, EmployeeUpdate


class EmployeeConflictError(Exception):
    def __init__(self, message: str) -> None:
        super().__init__(message)
        self.message = message


class EmployeeNotFoundError(Exception):
    pass


def _filtered_query(
    *,
    search: str | None,
    country: str | None,
    department: str | None,
    job_title: str | None,
) -> Select[tuple[Employee]]:
    stmt = select(Employee)
    if search:
        term = f"%{search.strip().lower()}%"
        stmt = stmt.where(
            or_(
                func.lower(Employee.first_name).like(term),
                func.lower(Employee.last_name).like(term),
                func.lower(Employee.email).like(term),
                func.lower(Employee.employee_code).like(term),
                func.lower(Employee.first_name + " " + Employee.last_name).like(term),
            )
        )
    if country:
        stmt = stmt.where(Employee.country == country)
    if department:
        stmt = stmt.where(Employee.department == department)
    if job_title:
        stmt = stmt.where(Employee.job_title == job_title)
    return stmt


def list_employees(
    db: Session,
    *,
    page: int = 1,
    page_size: int = DEFAULT_PAGE_SIZE,
    search: str | None = None,
    country: str | None = None,
    department: str | None = None,
    job_title: str | None = None,
    sort_by: str = "last_name",
    sort_dir: str = "asc",
) -> tuple[list[Employee], int, int, int]:
    page = max(page, 1)
    page_size = min(max(page_size, 1), MAX_PAGE_SIZE)
    if sort_by not in SORTABLE_FIELDS:
        sort_by = "last_name"
    if sort_dir not in {"asc", "desc"}:
        sort_dir = "asc"

    filtered = _filtered_query(
        search=search, country=country, department=department, job_title=job_title
    )
    total = db.scalar(select(func.count()).select_from(filtered.subquery())) or 0

    sort_column = getattr(Employee, sort_by)
    order = sort_column.desc() if sort_dir == "desc" else sort_column.asc()
    rows = db.scalars(
        filtered.order_by(order, Employee.id.asc())
        .offset((page - 1) * page_size)
        .limit(page_size)
    ).all()
    pages = ceil(total / page_size) if total else 0
    return list(rows), total, page, pages


def get_employee(db: Session, employee_id: int) -> Employee:
    employee = db.get(Employee, employee_id)
    if employee is None:
        raise EmployeeNotFoundError
    return employee


def _next_employee_code(db: Session) -> str:
    latest = db.scalar(select(func.max(Employee.id))) or 0
    return f"ACME-{latest + 1:05d}"


def create_employee(db: Session, payload: EmployeeCreate) -> Employee:
    data = payload.model_dump()
    code = data.pop("employee_code") or _next_employee_code(db)
    employee = Employee(employee_code=code, **data)
    db.add(employee)
    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise EmployeeConflictError("employee_code or email already exists") from exc
    db.refresh(employee)
    return employee


def update_employee(db: Session, employee_id: int, payload: EmployeeUpdate) -> Employee:
    employee = get_employee(db, employee_id)
    for field, value in payload.model_dump().items():
        setattr(employee, field, value)
    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise EmployeeConflictError("employee_code or email already exists") from exc
    db.refresh(employee)
    return employee


def delete_employee(db: Session, employee_id: int) -> None:
    employee = get_employee(db, employee_id)
    db.delete(employee)
    db.commit()


def filter_options(db: Session) -> dict[str, list[str]]:
    countries = db.scalars(select(Employee.country).distinct().order_by(Employee.country)).all()
    departments = db.scalars(
        select(Employee.department).distinct().order_by(Employee.department)
    ).all()
    job_titles = db.scalars(
        select(Employee.job_title).distinct().order_by(Employee.job_title)
    ).all()
    return {
        "countries": list(countries),
        "departments": list(departments),
        "job_titles": list(job_titles),
    }
