from __future__ import annotations

from datetime import date, datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator

from app.constants import COUNTRY_CURRENCY, DEPARTMENTS, JOB_TITLES_BY_DEPARTMENT


def _all_job_titles() -> set[str]:
    titles: set[str] = set()
    for group in JOB_TITLES_BY_DEPARTMENT.values():
        titles.update(group)
    return titles


ALLOWED_TITLES = _all_job_titles()
ALLOWED_COUNTRIES = set(COUNTRY_CURRENCY)
ALLOWED_DEPARTMENTS = set(DEPARTMENTS)
ALLOWED_CURRENCIES = set(COUNTRY_CURRENCY.values())


class EmployeeBase(BaseModel):
    first_name: str = Field(min_length=1, max_length=80)
    last_name: str = Field(min_length=1, max_length=80)
    email: EmailStr
    country: str
    department: str
    job_title: str
    hire_date: date
    salary_amount: Decimal = Field(gt=0, max_digits=12, decimal_places=2)
    currency: str = Field(min_length=3, max_length=3)

    @field_validator("first_name", "last_name")
    @classmethod
    def strip_name(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("must not be blank")
        return cleaned

    @field_validator("country")
    @classmethod
    def validate_country(cls, value: str) -> str:
        if value not in ALLOWED_COUNTRIES:
            raise ValueError(f"unsupported country: {value}")
        return value

    @field_validator("department")
    @classmethod
    def validate_department(cls, value: str) -> str:
        if value not in ALLOWED_DEPARTMENTS:
            raise ValueError(f"unsupported department: {value}")
        return value

    @field_validator("job_title")
    @classmethod
    def validate_title(cls, value: str) -> str:
        if value not in ALLOWED_TITLES:
            raise ValueError(f"unsupported job title: {value}")
        return value

    @field_validator("currency")
    @classmethod
    def validate_currency(cls, value: str) -> str:
        code = value.upper()
        if code not in ALLOWED_CURRENCIES:
            raise ValueError(f"unsupported currency: {value}")
        return code


class EmployeeCreate(EmployeeBase):
    employee_code: str | None = Field(default=None, max_length=20)

    @field_validator("employee_code")
    @classmethod
    def strip_code(cls, value: str | None) -> str | None:
        if value is None:
            return None
        cleaned = value.strip()
        return cleaned or None


class EmployeeUpdate(EmployeeBase):
    employee_code: str = Field(min_length=1, max_length=20)

    @field_validator("employee_code")
    @classmethod
    def strip_code(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("must not be blank")
        return cleaned


class EmployeeRead(EmployeeBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    employee_code: str
    created_at: datetime
    updated_at: datetime


class EmployeeListResponse(BaseModel):
    items: list[EmployeeRead]
    total: int
    page: int
    page_size: int
    pages: int


class FilterOptions(BaseModel):
    countries: list[str]
    departments: list[str]
    job_titles: list[str]
