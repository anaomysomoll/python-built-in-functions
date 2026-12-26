import base64
import binascii
import re
import secrets

from starlette.datastructures import Headers, MutableHeaders
from starlette.responses import JSONResponse


def build_demo_credentials(username, password):

    if not re.fullmatch(
        r"[A-Za-z0-9_.-]{1,64}",
        username or ""
    ):
        raise RuntimeError(
            "Invalid or missing demo username."
        )

    if not re.fullmatch(
        r"[!-~]{24,128}",
        password or ""
    ):
        raise RuntimeError(
            "Demo password must contain "
            "24 to 128 printable ASCII characters."
        )

    return f"{username}:{password}".encode("utf-8")


class DemoAuthMiddleware:

    def __init__(self, app, expected_credentials):

        self.app = app
        self.expected_credentials = expected_credentials


    def is_authorized(self, headers):

        values = headers.getlist("authorization")

        if len(values) != 1:
            return False

        authorization = values[0]

        if len(authorization) > 1024:
            return False

        scheme, separator, token = authorization.partition(" ")

        if (
            scheme.lower() != "basic"
            or not separator
            or not token
        ):
            return False

        try:

            credentials = base64.b64decode(
                token,
                validate=True
            )

        except (ValueError, binascii.Error):
            return False

        return secrets.compare_digest(
            credentials,
            self.expected_credentials
        )


    async def __call__(self, scope, receive, send):

        if scope["type"] != "http":

            await self.app(scope, receive, send)
            return

        # Allow the hosting provider's health check.
        if (
            scope.get("path") == "/api/health"
            and scope.get("method") == "GET"
        ):

            await self.app(scope, receive, send)
            return

        headers = Headers(scope=scope)

        if not self.is_authorized(headers):

            response = JSONResponse(
                {"detail": "Authentication required."},
                status_code=401,
                headers={
                    "WWW-Authenticate": (
                        'Basic realm="Private Python Tutor Demo", '
                        'charset="UTF-8"'
                    ),
                    "Cache-Control": "no-store",
                    "X-Content-Type-Options": "nosniff",
                    "X-Frame-Options": "DENY",
                    "Referrer-Policy": "no-referrer"
                }
            )

            await response(scope, receive, send)
            return

        # Prevent private responses from being cached.
        async def private_send(message):

            if message["type"] == "http.response.start":

                response_headers = MutableHeaders(
                    scope=message
                )

                response_headers["Cache-Control"] = "no-store"

            await send(message)

        await self.app(
            scope,
            receive,
            private_send
        )