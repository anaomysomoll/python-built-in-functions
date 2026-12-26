FROM python:3.14-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    AI_ENABLED=false

WORKDIR /app

# Install dependencies
COPY backend/requirements.txt ./backend/requirements.txt

RUN python -m pip install --no-cache-dir \
    -r backend/requirements.txt

# Create a non-root application user
RUN useradd --create-home --uid 10001 appuser

# Copy application files
COPY --chown=appuser:appuser backend/ ./backend/
COPY --chown=appuser:appuser frontend/ ./frontend/

USER appuser

EXPOSE 8001

CMD ["python", "-m", "uvicorn", "backend.main:app", "--host", "0.0.0.0", "--port", "8001"]