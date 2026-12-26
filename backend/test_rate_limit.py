import os
import tempfile
import unittest

from pathlib import Path
from unittest.mock import patch

import psycopg

from fastapi import HTTPException
from backend.rate_limit import check_rate_limit


class RateLimitTests(unittest.TestCase):

    def setUp(self):

        directory = tempfile.TemporaryDirectory()

        self.addCleanup(directory.cleanup)

        self.db_path = Path(directory.name) / "usage.sqlite3"

        environment = patch.dict(
            os.environ,
            {
                "AI_RATE_LIMIT_BACKEND": "sqlite",
                "AI_RATE_LIMIT_DB": str(self.db_path),
                "AI_RATE_LIMIT_DATABASE_URL": ""
            }
        )

        environment.start()

        self.addCleanup(environment.stop)


    def test_default_sqlite_backend(self):

        os.environ.pop(
            "AI_RATE_LIMIT_BACKEND",
            None
        )

        check_rate_limit("test-client")

        self.assertTrue(self.db_path.exists())


    def test_sqlite_individual_limit(self):

        for _ in range(4):

            check_rate_limit("test-client")

        with self.assertRaises(HTTPException) as error:

            check_rate_limit("test-client")

        self.assertEqual(
            error.exception.status_code,
            429
        )


    def test_sqlite_global_limit(self):

        with patch(
            "backend.rate_limit.MAX_DAILY_CALLS",
            2
        ):

            check_rate_limit("client-a")
            check_rate_limit("client-b")

            with self.assertRaises(HTTPException) as error:

                check_rate_limit("client-c")

        self.assertEqual(
            error.exception.status_code,
            429
        )

        self.assertEqual(
            error.exception.detail,
            "Daily AI usage limit reached."
        )


    def test_invalid_storage_backend(self):

        os.environ["AI_RATE_LIMIT_BACKEND"] = "invalid"

        with self.assertRaises(HTTPException) as error:

            check_rate_limit("test-client")

        self.assertEqual(
            error.exception.status_code,
            429
        )


    def test_missing_postgres_credentials(self):

        os.environ["AI_RATE_LIMIT_BACKEND"] = "postgres"

        with self.assertRaises(HTTPException) as error:

            check_rate_limit("test-client")

        self.assertEqual(
            error.exception.status_code,
            429
        )


    def test_postgres_connection_failure(self):

        os.environ["AI_RATE_LIMIT_BACKEND"] = "postgres"

        os.environ["AI_RATE_LIMIT_DATABASE_URL"] = (
            "postgresql://fake:fake@invalid.example/test"
        )

        with patch(
            "backend.postgres_rate_limit.psycopg.connect",
            side_effect=psycopg.OperationalError(
                "Simulated connection failure"
            )
        ):

            with self.assertRaises(HTTPException) as error:

                check_rate_limit("test-client")

        self.assertEqual(
            error.exception.status_code,
            429
        )

        self.assertEqual(
            error.exception.detail,
            "AI usage tracking is temporarily unavailable."
        )


    def test_postgres_backend_dispatch(self):

        os.environ["AI_RATE_LIMIT_BACKEND"] = "postgres"

        with patch(
            "backend.postgres_rate_limit.check_postgres_rate_limit"
        ) as limiter:

            check_rate_limit("test-client")

            limiter.assert_called_once_with(
                "test-client",
                4,
                30
            )


if __name__ == "__main__":
    unittest.main()