from __future__ import annotations

import os
import shutil
from pathlib import Path

from app.config import SEEDED_SQLITE_PATH, sqlalchemy_url
from app.db import configure_database, init_db
from app.seed import seed_database


RUNTIME_SQLITE = Path("/tmp/acme-salary.db")


def storage_mode() -> str:
    if os.environ.get("DATABASE_URL", "").strip():
        return "postgres"
    if os.environ.get("VERCEL"):
        return "sqlite-ephemeral"
    return "sqlite"


def prepare_sqlite_file() -> None:
    """Copy the pre-seeded snapshot into writable /tmp on Vercel."""
    if storage_mode() != "sqlite-ephemeral":
        return
    if RUNTIME_SQLITE.exists():
        return
    if SEEDED_SQLITE_PATH.exists():
        shutil.copy(SEEDED_SQLITE_PATH, RUNTIME_SQLITE)


def prepare_database() -> None:
    prepare_sqlite_file()
    # Rebind only on Vercel, after the snapshot is copied into /tmp.
    # Tests point the engine at a temporary file before the app starts.
    if storage_mode() == "sqlite-ephemeral":
        configure_database(sqlalchemy_url())
    init_db()
    if storage_mode() == "postgres":
        # Hosted Postgres starts empty; load the same deterministic 10k snapshot.
        seed_database(reset=False)
    elif storage_mode() == "sqlite-ephemeral" and not SEEDED_SQLITE_PATH.exists():
        seed_database(reset=False)
