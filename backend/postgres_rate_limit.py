import math
import os

from datetime import timedelta

import certifi
import psycopg

from fastapi import HTTPException


def check_postgres_rate_limit(
    client_ip,
    max_per_minute,
    max_daily
):

    database_url = os.getenv(
        "AI_RATE_LIMIT_DATABASE_URL"
    )

    if not database_url:

        raise HTTPException(
            status_code=429,
            detail="AI usage tracking is not configured."
        )

    try:

        with psycopg.connect(
            database_url,
            connect_timeout=10,
            sslmode="verify-full",
            sslrootcert=certifi.where(),
            channel_binding="require"
        ) as db:

            with db.cursor() as cursor:

                cursor.execute(
                    "SET TRANSACTION ISOLATION LEVEL READ COMMITTED"
                )

                cursor.execute(
                    "SET LOCAL lock_timeout = '5s'"
                )

                cursor.execute(
                    "SET LOCAL statement_timeout = '10s'"
                )

                # Serialize rate-limit checks across connections.
                cursor.execute(
                    "SELECT pg_advisory_xact_lock(%s)",
                    (746290381021,)
                )

                # Use database time after acquiring the lock.
                cursor.execute("SELECT clock_timestamp()")
                now = cursor.fetchone()[0]

                daily_cutoff = now - timedelta(days=1)

                minute_cutoff = now - timedelta(minutes=1)

                # Remove expired usage records.
                cursor.execute("""
                    DELETE FROM tutor_usage.ai_calls
                    WHERE called_at <= %s
                """, (daily_cutoff,))

                # Check global usage.
                cursor.execute("""
                    SELECT COUNT(*), MIN(called_at)
                    FROM tutor_usage.ai_calls
                """)

                total, oldest = cursor.fetchone()

                rejection = None

                if total >= max_daily:

                    retry_after = max(
                        1,
                        math.ceil(
                            (
                                oldest
                                + timedelta(days=1)
                                - now
                            ).total_seconds()
                        )
                    )

                    rejection = HTTPException(
                        status_code=429,
                        detail="Daily AI usage limit reached.",
                        headers={
                            "Retry-After": str(retry_after)
                        }
                    )

                else:

                    # Check individual visitor usage.
                    cursor.execute("""
                        SELECT COUNT(*), MIN(called_at)
                        FROM tutor_usage.ai_calls
                        WHERE client_ip = %s
                        AND called_at > %s
                    """, (client_ip, minute_cutoff))

                    recent, oldest_recent = cursor.fetchone()

                    if recent >= max_per_minute:

                        retry_after = max(
                            1,
                            math.ceil(
                                (
                                    oldest_recent
                                    + timedelta(minutes=1)
                                    - now
                                ).total_seconds()
                            )
                        )

                        rejection = HTTPException(
                            status_code=429,
                            detail=(
                                "Too many questions. "
                                "Please wait a minute."
                            ),
                            headers={
                                "Retry-After": str(retry_after)
                            }
                        )

                if rejection is None:

                    # Reserve one Gemini call.
                    cursor.execute("""
                        INSERT INTO tutor_usage.ai_calls (
                            called_at,
                            client_ip
                        )
                        VALUES (%s, %s)
                    """, (now, client_ip))

        # The database transaction has committed.
        if rejection is not None:
            raise rejection

        print(
            f"PostgreSQL AI calls used: {total + 1}/{max_daily}",
            flush=True
        )

    except (psycopg.Error, OSError, ValueError) as error:

        # Never log database connection credentials.
        print(
            "PostgreSQL usage tracking unavailable:",
            type(error).__name__,
            flush=True
        )

        # Fail closed: do not allow untracked Gemini calls.
        raise HTTPException(
            status_code=429,
            detail="AI usage tracking is temporarily unavailable.",
            headers={"Retry-After": "60"}
        ) from None