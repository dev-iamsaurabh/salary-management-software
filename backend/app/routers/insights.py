from __future__ import annotations

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.db import get_db
from app.schemas_insights import (
    CountryInsight,
    DepartmentInsight,
    DistributionBucket,
    InsightsOverviewResponse,
    JobTitleInsight,
    OverviewInsight,
    RolePay,
)
from app.services import insights as insights_service

router = APIRouter(prefix="/api/insights", tags=["insights"])


@router.get("/overview", response_model=OverviewInsight)
def api_overview(db: Session = Depends(get_db)) -> OverviewInsight:
    return OverviewInsight(**insights_service.overview(db))


@router.get("/by-country", response_model=list[CountryInsight])
def api_by_country(db: Session = Depends(get_db)) -> list[CountryInsight]:
    return [CountryInsight(**row) for row in insights_service.by_country(db)]


@router.get("/by-department", response_model=list[DepartmentInsight])
def api_by_department(db: Session = Depends(get_db)) -> list[DepartmentInsight]:
    return [DepartmentInsight(**row) for row in insights_service.by_department(db)]


@router.get("/by-job-title", response_model=list[JobTitleInsight])
def api_by_job_title(
    country: str | None = Query(default=None),
    db: Session = Depends(get_db),
) -> list[JobTitleInsight]:
    return [JobTitleInsight(**row) for row in insights_service.by_job_title(db, country)]


@router.get("/distribution", response_model=list[DistributionBucket])
def api_distribution(db: Session = Depends(get_db)) -> list[DistributionBucket]:
    return [DistributionBucket(**row) for row in insights_service.distribution(db)]


@router.get("/roles")
def api_roles(db: Session = Depends(get_db)) -> dict[str, list[RolePay]]:
    highest, lowest = insights_service.roles(db)
    return {
        "highest_paid_roles": [RolePay(**row) for row in highest],
        "lowest_paid_roles": [RolePay(**row) for row in lowest],
    }


@router.get("/dashboard", response_model=InsightsOverviewResponse)
def api_dashboard(db: Session = Depends(get_db)) -> InsightsOverviewResponse:
    highest, lowest = insights_service.roles(db)
    return InsightsOverviewResponse(
        overview=OverviewInsight(**insights_service.overview(db)),
        by_country=[CountryInsight(**row) for row in insights_service.by_country(db)],
        by_department=[DepartmentInsight(**row) for row in insights_service.by_department(db)],
        distribution=[DistributionBucket(**row) for row in insights_service.distribution(db)],
        highest_paid_roles=[RolePay(**row) for row in highest],
        lowest_paid_roles=[RolePay(**row) for row in lowest],
    )
