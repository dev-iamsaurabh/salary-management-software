from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy.orm import Session

from app.constants import DEFAULT_PAGE_SIZE
from app.db import get_db
from app.schemas import (
    EmployeeCreate,
    EmployeeListResponse,
    EmployeeRead,
    EmployeeUpdate,
    FilterOptions,
)
from app.services.employees import (
    EmployeeConflictError,
    EmployeeNotFoundError,
    create_employee,
    delete_employee,
    filter_options,
    get_employee,
    list_employees,
    update_employee,
)

router = APIRouter(tags=["employees"])


@router.get("/api/employees", response_model=EmployeeListResponse)
def api_list_employees(
    page: int = Query(1, ge=1),
    page_size: int = Query(DEFAULT_PAGE_SIZE, ge=1, le=100),
    search: str | None = None,
    country: str | None = None,
    department: str | None = None,
    job_title: str | None = None,
    sort_by: str = "last_name",
    sort_dir: str = "asc",
    db: Session = Depends(get_db),
) -> EmployeeListResponse:
    items, total, page, pages = list_employees(
        db,
        page=page,
        page_size=page_size,
        search=search,
        country=country,
        department=department,
        job_title=job_title,
        sort_by=sort_by,
        sort_dir=sort_dir,
    )
    return EmployeeListResponse(
        items=items, total=total, page=page, page_size=page_size, pages=pages
    )


@router.post("/api/employees", response_model=EmployeeRead, status_code=status.HTTP_201_CREATED)
def api_create_employee(payload: EmployeeCreate, db: Session = Depends(get_db)) -> EmployeeRead:
    try:
        return create_employee(db, payload)
    except EmployeeConflictError as exc:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=exc.message) from exc


@router.get("/api/employees/{employee_id}", response_model=EmployeeRead)
def api_get_employee(employee_id: int, db: Session = Depends(get_db)) -> EmployeeRead:
    try:
        return get_employee(db, employee_id)
    except EmployeeNotFoundError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Employee not found") from exc


@router.put("/api/employees/{employee_id}", response_model=EmployeeRead)
def api_update_employee(
    employee_id: int, payload: EmployeeUpdate, db: Session = Depends(get_db)
) -> EmployeeRead:
    try:
        return update_employee(db, employee_id, payload)
    except EmployeeNotFoundError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Employee not found") from exc
    except EmployeeConflictError as exc:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=exc.message) from exc


@router.delete("/api/employees/{employee_id}", status_code=status.HTTP_204_NO_CONTENT)
def api_delete_employee(employee_id: int, db: Session = Depends(get_db)) -> Response:
    try:
        delete_employee(db, employee_id)
    except EmployeeNotFoundError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Employee not found") from exc
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.get("/api/meta/filters", response_model=FilterOptions)
def api_filter_options(db: Session = Depends(get_db)) -> FilterOptions:
    return FilterOptions(**filter_options(db))
