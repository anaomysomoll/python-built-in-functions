import os
import unittest

from unittest.mock import patch
from fastapi.testclient import TestClient


# Disable Gemini while importing the application
with patch.dict(os.environ, {"AI_ENABLED": "false"}):
    from backend import main


class SecurityTests(unittest.TestCase):

    def setUp(self):

        # Prevent real Gemini calls during tests
        self.enterContext(
            patch.object(main, "client", None)
        )

        self.client = self.enterContext(
            TestClient(main.app)
        )


    # Test website availability
    def test_homepage(self):

        response = self.client.get("/")

        self.assertEqual(response.status_code, 200)


    # Test security headers
    def test_security_headers(self):

        response = self.client.get("/")

        self.assertEqual(
            response.headers["X-Frame-Options"],
            "DENY"
        )

        self.assertEqual(
            response.headers["X-Content-Type-Options"],
            "nosniff"
        )

        self.assertIn(
            "Content-Security-Policy",
            response.headers
        )


    # Test private environment file protection
    def test_private_environment(self):

        for path in ("/backend/.env", "/.env"):

            response = self.client.get(path)

            self.assertEqual(response.status_code, 404)


    # Test database protection
    def test_private_database(self):

        for path in (
            "/backend/ai_usage.sqlite3",
            "/ai_usage.sqlite3"
        ):

            response = self.client.get(path)

            self.assertEqual(response.status_code, 404)


    # Test invalid content type
    def test_invalid_content_type(self):

        response = self.client.post(
            "/api/chat",
            content="Hello",
            headers={
                "Content-Type": "text/plain"
            }
        )

        self.assertEqual(response.status_code, 415)


    # Test oversized requests
    def test_oversized_request(self):

        response = self.client.post(
            "/api/chat",
            json={
                "message": "a" * 300000
            }
        )

        self.assertEqual(response.status_code, 413)


    # Test empty questions
    def test_empty_question(self):

        response = self.client.post(
            "/api/chat",
            json={
                "message": ""
            }
        )

        self.assertEqual(response.status_code, 422)


    # Test maximum question length
    def test_question_length(self):

        response = self.client.post(
            "/api/chat",
            json={
                "message": "a" * 2001
            }
        )

        self.assertEqual(response.status_code, 422)


    # Test conversation history limit
    def test_history_limit(self):

        response = self.client.post(
            "/api/chat",
            json={
                "message": "Explain len()",
                "history": [
                    {
                        "question": "Question",
                        "answer": "Answer"
                    }
                    for _ in range(4)
                ]
            }
        )

        self.assertEqual(response.status_code, 422)


    # Test disabled Gemini
    def test_ai_disabled(self):

        response = self.client.get("/api/health")

        self.assertEqual(response.status_code, 200)

        self.assertFalse(
            response.json()["ai_configured"]
        )


    # Test fallback without using API quota
    def test_reference_fallback(self):

        with patch.object(
            main,
            "check_rate_limit"
        ) as rate_limit:

            response = self.client.post(
                "/api/chat",
                json={
                    "message": "What does len() do?"
                }
            )

            rate_limit.assert_not_called()

        self.assertEqual(response.status_code, 200)

        data = response.json()

        self.assertTrue(data.get("reply"))

        self.assertNotEqual(data.get("mode"), "ai")

        self.assertEqual(
            response.headers["Cache-Control"],
            "no-store"
        )


if __name__ == "__main__":
    unittest.main(verbosity=2)