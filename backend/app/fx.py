from __future__ import annotations

from decimal import Decimal

from app.constants import FX_TO_USD


def to_usd(amount: float | Decimal, currency: str) -> float:
    rate = FX_TO_USD.get(currency.upper())
    if rate is None:
        raise ValueError(f"Unsupported currency: {currency}")
    return float(amount) * rate


def usd_sql_expression(salary_column, currency_column):
    """Build a SQL CASE that converts salary to USD using static rates."""
    from sqlalchemy import case, literal

    branches = [
        (currency_column == code, salary_column * literal(rate))
        for code, rate in FX_TO_USD.items()
    ]
    return case(*branches, else_=salary_column)
