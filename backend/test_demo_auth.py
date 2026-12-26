import unittest

from fastapi import FastAPI
from fastapi.testclient import TestClient

from backend.demo_auth import (
    DemoAuthMiddleware,
    build_demo_credentials
)


# Fake credentials exclusively for automated testing.
TEST_USERNAME = "recruiter"
TEST_PASSWORD = "fake-test-password-not-a-real-secret"


class DemoAuthTests(unittest.TestCase):

    def setUp(self):

        app = FastAPI()

        @app.get("/")
        def homepage():
            return {"page": "homepage"}

        @app.get("/script.js")
        def frontend_script():
            return {"file": "script.js"}

        @app.get("/api/health")
        def health():
            return {"status": "online"}

        @app.post("/api/chat")
        def chat():
            return {"mode": "reference"}

        credentials = build_demo_credentials(
            TEST_USERNAME,
            TEST_PASSWORD
        )

        app.add_middleware(
            DemoAuthMiddleware,
            expected_credentials=credentials
        )

        self.client = TestClient(app)


    def test_homepage_requires_authentication(self):

        response = self.client.get("/")

        self.assertEqual(response.status_code, 401)

        self.assertIn(
            "Basic",
            response.headers["www-authenticate"]
        )


    def test_valid_credentials(self):

        response = self.client.get(
            "/",
            auth=(TEST_USERNAME, TEST_PASSWORD)
        )

        self.assertEqual(response.status_code, 200)


    def test_wrong_password(self):

        response = self.client.get(
            "/",
            auth=(TEST_USERNAME, "incorrect-password")
        )

        self.assertEqual(response.status_code, 401)


    def test_wrong_username(self):

        response = self.client.get(
            "/",
            auth=("unknown-user", TEST_PASSWORD)
        )

        self.assertEqual(response.status_code, 401)


    def test_malformed_authorization(self):

        response = self.client.get(
            "/",
            headers={
                "Authorization": "Basic !!!"
            }
        )

        self.assertEqual(response.status_code, 401)


    def test_unsupported_authentication_scheme(self):

        response = self.client.get(
            "/",
            headers={
                "Authorization": "Bearer invalid-token"
            }
        )

        self.assertEqual(response.status_code, 401)


    def test_frontend_files_are_protected(self):

        response = self.client.get("/script.js")

        self.assertEqual(response.status_code, 401)


    def test_chat_requires_authentication(self):

        response = self.client.post(
            "/api/chat",
            json={"message": "Explain len()"}
        )

        self.assertEqual(response.status_code, 401)


    def test_authenticated_chat(self):

        response = self.client.post(
            "/api/chat",
            json={"message": "Explain len()"},
            auth=(TEST_USERNAME, TEST_PASSWORD)
        )

        self.assertEqual(response.status_code, 200)


    def test_health_check_is_accessible(self):

        response = self.client.get("/api/health")

        self.assertEqual(response.status_code, 200)


    def test_private_response_not_cached(self):

        response = self.client.get(
            "/",
            auth=(TEST_USERNAME, TEST_PASSWORD)
        )

        self.assertEqual(
            response.headers["cache-control"],
            "no-store"
        )


    def test_missing_username(self):

        with self.assertRaises(RuntimeError):

            build_demo_credentials(
                "",
                TEST_PASSWORD
            )


    def test_short_password(self):

        with self.assertRaises(RuntimeError):

            build_demo_credentials(
                TEST_USERNAME,
                "123456"
            )


if __name__ == "__main__":
    unittest.main()