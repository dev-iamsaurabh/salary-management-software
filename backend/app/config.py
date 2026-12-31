from __future__ import annotations

import os
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BACKEND_DIR / "data"
DEFAULT_SQLITE_PATH = DATA_DIR / "salary.db"
SEEDED_SQLITE_PATH = DATA_DIR / "salary.seed.db"


def sqlalchemy_url() -> str:
    """Return the SQLAlchemy URL.

    DATABASE_URL wins when set (hosted Postgres). Otherwise use SQLite.
    On Vercel the process copies the pre-seeded file into /tmp because the
    deployment bundle is read-only.
    """
    raw = os.environ.get("DATABASE_URL", "").strip()
    if raw:
        if raw.startswith("postgres://"):
            raw = "postgresql://" + raw[len("postgres://") :]
        if raw.startswith("postgresql://"):
            raw = "postgresql+psycopg://" + raw[len("postgresql://") :]
        return raw

    sqlite_path = os.environ.get("SQLITE_PATH", "").strip()
    if sqlite_path:
        return f"sqlite:///{sqlite_path}"

    if os.environ.get("VERCEL"):
        return "sqlite:////tmp/acme-salary.db"

    return f"sqlite:///{DEFAULT_SQLITE_PATH}"
