#!/usr/bin/env python3
"""Build the read-mostly SQLite snapshot used by the Vercel demo."""

from __future__ import annotations

import os
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

SEEDED = ROOT / "data" / "salary.seed.db"
os.environ["SQLITE_PATH"] = str(SEEDED)

from app.db import configure_database, engine, init_db  # noqa: E402
from app.seed import seed_database  # noqa: E402


def main() -> None:
    SEEDED.parent.mkdir(parents=True, exist_ok=True)
    if SEEDED.exists():
        SEEDED.unlink()
    configure_database(f"sqlite:///{SEEDED}")
    init_db()
    count = seed_database(count=10_000, seed=42, reset=True)
    with engine.connect() as connection:
        connection.exec_driver_sql("PRAGMA wal_checkpoint(TRUNCATE)")
        connection.commit()
    print(f"Wrote {count} employees to {SEEDED}")


if __name__ == "__main__":
    main()
