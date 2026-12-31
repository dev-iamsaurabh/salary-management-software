#!/usr/bin/env python3
"""Load 10,000 deterministic ACME employees into the configured database."""

from __future__ import annotations

import argparse
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.constants import SEED_EMPLOYEE_COUNT, SEED_RNG_SEED
from app.seed import seed_database


def main() -> None:
    parser = argparse.ArgumentParser(description="Seed ACME employee salary data")
    parser.add_argument("--count", type=int, default=SEED_EMPLOYEE_COUNT)
    parser.add_argument("--seed", type=int, default=SEED_RNG_SEED)
    parser.add_argument(
        "--keep",
        action="store_true",
        help="Do not wipe existing rows; skip if the table is already populated",
    )
    args = parser.parse_args()

    started = time.perf_counter()
    inserted = seed_database(count=args.count, seed=args.seed, reset=not args.keep)
    elapsed = time.perf_counter() - started
    print(f"Seeded {inserted} employees in {elapsed:.2f}s")


if __name__ == "__main__":
    main()
