"""Reference data for countries, org structure, and static FX rates.

FX rates convert one unit of local currency into USD. They are fixed so
org-wide insights stay deterministic for review; they are not live market data.
"""

from __future__ import annotations

COUNTRY_CURRENCY: dict[str, str] = {
    "United States": "USD",
    "United Kingdom": "GBP",
    "India": "INR",
    "Germany": "EUR",
    "Canada": "CAD",
    "Australia": "AUD",
    "Singapore": "SGD",
    "Brazil": "BRL",
    "Japan": "JPY",
    "Netherlands": "EUR",
}

# Units of USD per 1 unit of local currency.
FX_TO_USD: dict[str, float] = {
    "USD": 1.0,
    "GBP": 1.27,
    "INR": 0.012,
    "EUR": 1.08,
    "CAD": 0.74,
    "AUD": 0.66,
    "SGD": 0.74,
    "BRL": 0.18,
    "JPY": 0.0067,
}

DEPARTMENTS: tuple[str, ...] = (
    "Engineering",
    "Product",
    "Design",
    "Sales",
    "Marketing",
    "Finance",
    "Human Resources",
    "Operations",
    "Legal",
    "Customer Success",
)

JOB_TITLES_BY_DEPARTMENT: dict[str, tuple[str, ...]] = {
    "Engineering": (
        "Software Engineer",
        "Senior Software Engineer",
        "Staff Engineer",
        "Engineering Manager",
        "QA Engineer",
    ),
    "Product": (
        "Product Manager",
        "Senior Product Manager",
        "Product Analyst",
    ),
    "Design": (
        "Product Designer",
        "Senior Product Designer",
        "UX Researcher",
    ),
    "Sales": (
        "Account Executive",
        "Sales Manager",
        "Sales Development Representative",
    ),
    "Marketing": (
        "Marketing Manager",
        "Content Strategist",
        "Growth Marketer",
    ),
    "Finance": (
        "Financial Analyst",
        "Accountant",
        "Finance Manager",
    ),
    "Human Resources": (
        "HR Business Partner",
        "Recruiter",
        "HR Manager",
    ),
    "Operations": (
        "Operations Analyst",
        "Operations Manager",
        "Workplace Coordinator",
    ),
    "Legal": (
        "Counsel",
        "Paralegal",
        "Compliance Manager",
    ),
    "Customer Success": (
        "Customer Success Manager",
        "Support Specialist",
        "Support Manager",
    ),
}

# Approximate annual base salary midpoints in USD, before country multipliers.
TITLE_USD_MIDPOINT: dict[str, int] = {
    "Software Engineer": 110_000,
    "Senior Software Engineer": 145_000,
    "Staff Engineer": 180_000,
    "Engineering Manager": 175_000,
    "QA Engineer": 95_000,
    "Product Manager": 130_000,
    "Senior Product Manager": 160_000,
    "Product Analyst": 95_000,
    "Product Designer": 115_000,
    "Senior Product Designer": 145_000,
    "UX Researcher": 110_000,
    "Account Executive": 90_000,
    "Sales Manager": 130_000,
    "Sales Development Representative": 65_000,
    "Marketing Manager": 110_000,
    "Content Strategist": 80_000,
    "Growth Marketer": 95_000,
    "Financial Analyst": 90_000,
    "Accountant": 75_000,
    "Finance Manager": 130_000,
    "HR Business Partner": 95_000,
    "Recruiter": 75_000,
    "HR Manager": 115_000,
    "Operations Analyst": 75_000,
    "Operations Manager": 110_000,
    "Workplace Coordinator": 55_000,
    "Counsel": 150_000,
    "Paralegal": 70_000,
    "Compliance Manager": 120_000,
    "Customer Success Manager": 90_000,
    "Support Specialist": 55_000,
    "Support Manager": 95_000,
}

# Local market multipliers applied after converting the USD midpoint.
COUNTRY_PAY_MULTIPLIER: dict[str, float] = {
    "United States": 1.00,
    "United Kingdom": 0.82,
    "India": 0.28,
    "Germany": 0.78,
    "Canada": 0.80,
    "Australia": 0.85,
    "Singapore": 0.88,
    "Brazil": 0.38,
    "Japan": 0.72,
    "Netherlands": 0.80,
}

SORTABLE_FIELDS: frozenset[str] = frozenset(
    {
        "employee_code",
        "first_name",
        "last_name",
        "country",
        "department",
        "job_title",
        "salary_amount",
        "hire_date",
    }
)

DEFAULT_PAGE_SIZE = 25
MAX_PAGE_SIZE = 100
SEED_EMPLOYEE_COUNT = 10_000
SEED_RNG_SEED = 42
