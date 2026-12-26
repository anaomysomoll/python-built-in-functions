import math
import os
import sqlite3
import time
from contextlib import closing
from pathlib import Path

from fastapi import HTTPException


# Configure usage limits
MAX_CALLS_PER_MINUTE = 4
MAX_DAILY_CALLS = 30

MINUTE = 60
DAY = 86400


# Default database location
DEFAULT_DB = Path(__file__).with_name("ai_usage.sqlite3")


def check_rate_limit(client_ip):

    storage_backend = (
        os.getenv("AI_RATE_LIMIT_BACKEND", "sqlite")
        .strip()
        .lower()
    )

    if storage_backend == "postgres":

        from backend.postgres_rate_limit import (
            check_postgres_rate_limit
        )

        return check_postgres_rate_limit(
            client_ip,
            MAX_CALLS_PER_MINUTE,
            MAX_DAILY_CALLS
        )

    if storage_backend != "sqlite":

        raise HTTPException(
            status_code=429,
            detail="AI usage tracking is misconfigured."
        )

    db_path = os.getenv("AI_RATE_LIMIT_DB") or str(DEFAULT_DB)

    try:

        with closing(sqlite3.connect(db_path, timeout=5)) as db, db:

            # Prevent concurrent requests from bypassing limits
            db.execute("BEGIN IMMEDIATE")

            now = time.time()

            # Create the database table if necessary
            db.execute("""
                CREATE TABLE IF NOT EXISTS ai_calls (
                    called_at REAL NOT NULL,
                    client_ip TEXT NOT NULL
                )
            """)

            # Remove records older than 24 hours
            db.execute(
                "DELETE FROM ai_calls WHERE called_at <= ?",
                (now - DAY,)
            )

            # Check the website's global usage
            total, oldest = db.execute(
                "SELECT COUNT(*), MIN(called_at) FROM ai_calls"
            ).fetchone()

            if total >= MAX_DAILY_CALLS:

                retry_after = max(
                    1,
                    math.ceil(oldest + DAY - now)
                )

                raise HTTPException(
                    status_code=429,
                    detail="Daily AI usage limit reached.",
                    headers={"Retry-After": str(retry_after)}
                )

            # Check the individual visitor's usage
            recent, oldest_recent = db.execute("""
                SELECT COUNT(*), MIN(called_at)
                FROM ai_calls
                WHERE client_ip = ? AND called_at > ?
            """, (client_ip, now - MINUTE)).fetchone()

            if recent >= MAX_CALLS_PER_MINUTE:

                retry_after = max(
                    1,
                    math.ceil(oldest_recent + MINUTE - now)
                )

                raise HTTPException(
                    status_code=429,
                    detail="Too many questions. Please wait a minute.",
                    headers={"Retry-After": str(retry_after)}
                )

            # Reserve one AI call
            db.execute(
                "INSERT INTO ai_calls VALUES (?, ?)",
                (now, client_ip)
            )

        print(
            f"AI calls used: {total + 1}/{MAX_DAILY_CALLS}",
            flush=True
        )

    except sqlite3.Error as error:

        print(
            "AI usage storage unavailable:",
            type(error).__name__,
            flush=True
        )

        # Block AI requests if usage cannot be verified.
        # Existing 429 handling allows reference fallback.
        raise HTTPException(
            status_code=429,
            detail="AI usage tracking is temporarily unavailable.",
            headers={"Retry-After": "60"}
        ) from None