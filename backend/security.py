import asyncio

from starlette.datastructures import Headers, MutableHeaders
from starlette.responses import JSONResponse


# ========================================
# SECURITY CONFIGURATION
# ========================================

MAX_BODY_BYTES = 256 * 1024
MAX_ACTIVE_CHATS = 4
BODY_TIMEOUT = 10


# Basic enforced Content Security Policy
CSP = (
    "frame-ancestors 'none'; "
    "object-src 'none'; "
    "base-uri 'self'"
)


# Test stricter policies without blocking Pyodide
CSP_REPORT_ONLY = (
    "default-src 'self'; "
    "script-src 'self' 'wasm-unsafe-eval' https://cdn.jsdelivr.net; "
    "style-src 'self' 'unsafe-inline'; "
    "img-src 'self' data:; "
    "connect-src 'self' https://cdn.jsdelivr.net; "
    "worker-src 'self' blob:; "
    "frame-ancestors 'none'; "
    "object-src 'none'; "
    "base-uri 'self'; "
    "form-action 'self'"
)


class PayloadTooLarge(Exception):
    pass


# ========================================
# SECURITY MIDDLEWARE
# ========================================

class SecurityMiddleware:

    def __init__(self, app):

        self.app = app
        self.active_chats = 0


    async def __call__(self, scope, receive, send):

        if scope["type"] != "http":

            await self.app(scope, receive, send)
            return

        path = scope.get("path", "").rstrip("/")

        is_chat = (
            path == "/api/chat"
            and scope["method"] == "POST"
        )


        # ========================================
        # RESPONSE SECURITY HEADERS
        # ========================================

        async def secure_send(message):

            if message["type"] == "http.response.start":

                headers = MutableHeaders(scope=message)

                headers["X-Content-Type-Options"] = "nosniff"

                headers["X-Frame-Options"] = "DENY"

                headers["Referrer-Policy"] = "no-referrer"

                headers["Permissions-Policy"] = (
                    "camera=(), "
                    "microphone=(), "
                    "geolocation=()"
                )

                headers["Content-Security-Policy"] = CSP

                headers[
                    "Content-Security-Policy-Report-Only"
                ] = CSP_REPORT_ONLY

                if path.startswith("/api/"):

                    headers["Cache-Control"] = "no-store"

            await send(message)


        # Return a safe error response
        async def reject(status, detail):

            response = JSONResponse(
                {"detail": detail},
                status_code=status
            )

            await response(
                scope,
                receive,
                secure_send
            )


        # Allow normal website requests
        if not is_chat:

            await self.app(
                scope,
                receive,
                secure_send
            )

            return


        # ========================================
        # CONTENT TYPE VALIDATION
        # ========================================

        headers = Headers(scope=scope)

        content_type = (
            headers.get("content-type", "")
            .split(";")[0]
            .strip()
            .lower()
        )

        if content_type != "application/json":

            await reject(
                415,
                "Send questions as JSON."
            )

            return


        # ========================================
        # REQUEST SIZE LIMIT
        # ========================================

        content_length = headers.get("content-length")

        if content_length is not None:

            try:

                size = int(content_length)

                if size < 0:
                    raise ValueError

            except ValueError:

                await reject(
                    400,
                    "Invalid request length."
                )

                return

            if size > MAX_BODY_BYTES:

                await reject(
                    413,
                    "The request is too large."
                )

                return


        # ========================================
        # CONCURRENT REQUEST LIMIT
        # ========================================

        if self.active_chats >= MAX_ACTIVE_CHATS:

            await reject(
                503,
                "The tutor is busy. Please try again shortly."
            )

            return

        self.active_chats += 1

        try:

            # Read the body while enforcing the size limit
            async def read_body():

                body = bytearray()

                while True:

                    event = await receive()

                    if event["type"] == "http.disconnect":

                        return None

                    chunk = event.get("body", b"")

                    if len(body) + len(chunk) > MAX_BODY_BYTES:

                        raise PayloadTooLarge

                    body.extend(chunk)

                    if not event.get("more_body", False):

                        return bytes(body)


            try:

                body = await asyncio.wait_for(
                    read_body(),
                    timeout=BODY_TIMEOUT
                )

            except PayloadTooLarge:

                await reject(
                    413,
                    "The request is too large."
                )

                return

            except TimeoutError:

                await reject(
                    408,
                    "The request took too long to upload."
                )

                return

            if body is None:
                return


            # Forward the validated body to FastAPI
            delivered = False

            async def replay_body():

                nonlocal delivered

                if not delivered:

                    delivered = True

                    return {
                        "type": "http.request",
                        "body": body,
                        "more_body": False
                    }

                return await receive()


            await self.app(
                scope,
                replay_body,
                secure_send
            )

        finally:

            # Always release the request slot
            self.active_chats -= 1