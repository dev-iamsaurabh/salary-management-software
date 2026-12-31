from __future__ import annotations

from pydantic import BaseModel


class PayStats(BaseModel):
    headcount: int
    min_salary: float
    max_salary: float
    avg_salary: float
    median_salary: float
    currency: str


class CountryInsight(PayStats):
    country: str


class DepartmentInsight(PayStats):
    department: str


class JobTitleInsight(PayStats):
    job_title: str
    country: str | None = None


class DistributionBucket(BaseModel):
    label: str
    min_usd: float
    max_usd: float | None
    headcount: int


class RolePay(BaseModel):
    job_title: str
    headcount: int
    avg_salary_usd: float
    median_salary_usd: float


class OverviewInsight(BaseModel):
    headcount: int
    country_count: int
    department_count: int
    median_salary_usd: float
    avg_salary_usd: float


class InsightsOverviewResponse(BaseModel):
    overview: OverviewInsight
    by_country: list[CountryInsight]
    by_department: list[DepartmentInsight]
    distribution: list[DistributionBucket]
    highest_paid_roles: list[RolePay]
    lowest_paid_roles: list[RolePay]
