# Python Built-in Functions with AI Tutor

[![Python CI](https://github.com/anaomysomoll/python-built-in-functions/actions/workflows/ci.yml/badge.svg)](https://github.com/anaomysomoll/python-built-in-functions/actions/workflows/ci.yml)

An interactive full-stack educational web application for learning Python
built-in functions, practicing programming, and receiving AI-assisted explanations.

The platform combines an interactive Python reference, coding exercises,
a browser-based Python playground, and a retrieval-augmented AI tutor.

## Live Demo

The application is deployed on Render.

**[Launch Python Learning Platform](https://python-built-in-functions.onrender.com/)**

- The public demo operates in reference mode without live Gemini calls.
- The free hosting instance may require additional time to start
  after a period of inactivity.
- Local development supports optional Gemini integration.

## Features

### Interactive Python Reference

- 71 Python built-in functions and types
- Search and category filtering
- Expandable function cards
- Function signatures, inputs, outputs, and examples
- Interactive practice exercises
- Links to official Python documentation

### Python Playground

- Python execution directly in the browser using Pyodide
- Web Worker-based execution
- IDE-style line numbers and cursor position
- Automatic indentation
- Keyboard shortcuts
- Program input and output
- Execution timeout and stop controls

### AI Python Tutor

- Google Gemini integration
- Retrieval-Augmented Generation (RAG)
- Local knowledge base containing 71 Python functions
- TF-IDF-based lexical retrieval
- Conversation history and follow-up questions
- Contextual question suggestions
- AI tutor integration with function cards and search
- Formatted responses with retrieved reference links
- Local reference-based fallback when Gemini is unavailable

### User Interface

- Light and dark modes
- Responsive desktop and mobile layouts
- Sticky navigation
- Interactive buttons and cards
- Accessible keyboard controls

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| Backend | Python, FastAPI, Uvicorn |
| AI | Google Gemini API |
| Knowledge Retrieval | TF-IDF, lexical matching |
| Knowledge Base | JSON |
| Usage Tracking | SQLite |
| Browser Python Runtime | Pyodide, WebAssembly |
| Background Execution | Web Workers |
| Testing | unittest, FastAPI TestClient |
| Dependency Security | pip-audit |
| Continuous Integration | GitHub Actions |
| Containerization | Docker, Docker Compose |
| Cloud Deployment | Render |
| Version Control | Git, GitHub |

## System Architecture

The application separates the browser interface from the backend
and external AI service.

```mermaid
flowchart TD
    U[User] --> F[Frontend]

    F --> R[Python Function Reference]
    F --> E[Practice Exercises]
    F --> P[Python Playground]
    F --> C[AI Tutor]

    P --> W[Web Worker]
    W --> PY[Pyodide Runtime]
    PY --> O[Program Output]

    C --> S[Security Middleware]
    S --> A[FastAPI Chat Endpoint]
    A --> K[Knowledge Retriever]

    K <--> D[Local Knowledge Base]

    K --> T{AI Enabled?}

    T -->|Yes| L[SQLite Rate Limiter]
    T -->|No| B[Local Reference Fallback]

    L -->|Allowed| G[Google Gemini]
    L -->|Rate Limited| B

    G -->|Success| RESP[Response and References]
    G -->|Failure| B

    B --> RESP
    RESP --> F
```

The Python playground executes student code in the browser rather than
sending it to the backend for execution.

The AI tutor sends questions to the backend, retrieves relevant Python
function information, and supplies that information as context to Gemini
when live AI is enabled.

## Retrieval-Augmented Generation

Retrieval-Augmented Generation (RAG) combines information retrieval
with large language model generation.

Instead of relying entirely on the language model's existing knowledge,
the application retrieves relevant information from a local knowledge
base and includes it as additional context.

The RAG system follows these steps:

1. Receive the student's question.
2. Identify relevant Python built-in functions.
3. Retrieve information from the local knowledge base.
4. Combine retrieved information with the question and recent conversation.
5. Generate an AI-assisted explanation.
6. Return the response and retrieved references.

When Gemini is disabled, unavailable, or rate-limited, the platform
can provide relevant local reference information instead.

## Retrieval Evaluation

The retriever was evaluated using 16 manually constructed questions,
including direct function questions, comparisons, natural-language
descriptions, and unrelated questions.

| Metric | Result |
|---|---:|
| Evaluation questions | 16 |
| Retrieval precision | 66.67% |
| Average Recall@3 | 100% |
| Hit Rate@3 | 100% |
| Complete coverage | 100% |
| Unrelated query rejection | 100% |

These results describe retrieval performance on a small evaluation
dataset. They do not measure overall AI answer accuracy or guarantee
equivalent performance on unseen questions.

## Security and Reliability

The application includes:

- Server-side API credential management
- Environment variable configuration
- Private files excluded from Git
- Request body and message length validation
- Conversation history limits
- HTTP security headers
- Basic Content Security Policy
- Concurrent chat request limits
- Request upload and execution timeouts
- SQLite-based AI usage tracking
- Four Gemini request attempts per minute per client IP
- Thirty Gemini request attempts globally per rolling 24 hours
- Bounded API retries
- Configurable Gemini shutdown switch
- Safe rendering of AI-generated responses
- Browser-side Python execution
- Local reference fallback
- Non-root Docker application user
- Private files excluded from the Docker build context

Persistent usage tracking depends on the SQLite database surviving
server restarts and redeployments.

The stricter Content Security Policy is currently in report-only mode
to evaluate compatibility with the browser-based Python runtime.

These measures reduce common security risks but do not constitute
a comprehensive production security assessment.

## Project Structure

```text
python-built-in-functions/
├── .github/
│   └── workflows/
│       └── ci.yml
├── backend/
│   ├── .env.example
│   ├── build_knowledge_base.py
│   ├── fallback.py
│   ├── knowledge_base.json
│   ├── main.py
│   ├── rate_limit.py
│   ├── requirements.txt
│   ├── requirements-dev.txt
│   ├── retriever.py
│   ├── security.py
│   ├── test_retriever.py
│   └── test_security.py
├── frontend/
│   ├── index.html
│   ├── script.js
│   ├── style.css
│   ├── exercises.js
│   ├── exercises.css
│   ├── playground.js
│   ├── playground.css
│   ├── python-worker.js
│   ├── chatbot.js
│   ├── chatbot.css
│   ├── navigation.js
│   ├── theme.js
│   ├── theme.css
│   └── tutor_suggestions.js
├── .dockerignore
├── .gitignore
├── Dockerfile
├── compose.yaml
└── README.md
```

## Getting Started

Clone the repository:

```bash
git clone https://github.com/anaomysomoll/python-built-in-functions.git
cd python-built-in-functions
```

The application can be started using Docker or a local
Python virtual environment.

## Option 1: Run with Docker

The application supports containerized deployment using
Docker and Docker Compose.

### Prerequisites

- Docker Desktop or Docker Engine
- Docker Compose

### Build and start the application

```bash
docker compose up --build -d
```

Open:

http://127.0.0.1:8003

The Docker image includes the Python runtime, backend
dependencies, frontend, and FastAPI server.

The application runs as a non-root user inside the container.
Private environment files, virtual environments, and local
databases are excluded from the Docker build context.

AI is disabled by default. Reference mode remains available
without a Gemini API key.

No local Python installation or virtual environment is
required when running the application with Docker.

### View container status

```bash
docker compose ps
```

### View application logs

```bash
docker compose logs -f
```

### Stop the application

```bash
docker compose down
```

The default Docker configuration is intended for local development
and demonstration. Container-local database changes are not
guaranteed to survive container replacement.

## Option 2: Run Locally

The application was developed and tested locally with Python 3.14.

### 1. Create a virtual environment

```bash
python3 -m venv .venv
```

### 2. Activate the virtual environment

macOS or Linux:

```bash
source .venv/bin/activate
```

Windows PowerShell:

```powershell
.\.venv\Scripts\Activate.ps1
```

### 3. Install dependencies

```bash
python -m pip install -r backend/requirements.txt
```

### 4. Configure the environment

Create `backend/.env` using `backend/.env.example` as a template.

Reference mode does not require an API key.

```dotenv
AI_ENABLED=false
```

To enable Gemini for eligible local development use, configure:

```dotenv
AI_ENABLED=true
GEMINI_API_KEY=your_api_key_here
GEMINI_MODEL=gemini-3.1-flash-lite
```

Never commit your actual API key or private `.env` file.

### 5. Start the application

```bash
python -m uvicorn backend.main:app --reload --port 8001
```

Open:

http://127.0.0.1:8001

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Main application interface |
| GET | `/api/health` | Backend health and AI configuration status |
| POST | `/api/chat` | Submit a question to the Python tutor |

### Health Check

For local development:

```bash
curl http://127.0.0.1:8001/api/health
```

For Docker:

```bash
curl http://127.0.0.1:8003/api/health
```

Example response when Gemini is disabled:

```json
{
  "status": "online",
  "ai_configured": false,
  "model": "gemini-3.1-flash-lite",
  "fallback_available": true
}
```

## Testing

Install development dependencies:

```bash
python -m pip install -r backend/requirements-dev.txt
```

### Run security tests

```bash
python -m unittest backend.test_security -v
```

### Run retrieval evaluation

```bash
python -m backend.test_retriever
```

### Scan dependency vulnerabilities

```bash
python -m pip_audit
```

### Check dependency compatibility

```bash
python -m pip check
```

### Local Test Results

| Test | Result |
|---|---|
| Security tests | 11/11 passed |
| Retrieval evaluation | 16/16 passed |
| Dependency vulnerability scan | No known vulnerabilities reported |
| Dependency compatibility | No broken requirements reported |

These results represent the tested local environment at the time
of evaluation and are not a comprehensive security certification.

## Continuous Integration

GitHub Actions is configured to run the following checks on pushes
and pull requests:

- Dependency installation
- Dependency compatibility checks
- Dependency vulnerability scanning
- Python syntax validation
- Automated security tests
- Retrieval evaluation

Gemini is disabled during automated testing, so no AI API key is
required for the CI workflow.

The workflow configuration is available in:

```text
.github/workflows/ci.yml
```

## Cloud Deployment

The public application is hosted on Render using its Python
web service environment.

### Deployment Configuration

| Setting | Configuration |
|---|---|
| Hosting Provider | Render |
| Service Type | Web Service |
| Runtime | Python |
| Git Branch | main |
| Health Check | `/api/health` |
| AI Enabled | false |
| Deployment | Automatic on commit |

### Build Command

```bash
python -m pip install -r backend/requirements.txt
```

### Start Command

```bash
python -m uvicorn backend.main:app --host 0.0.0.0 --port $PORT
```

The public deployment uses reference mode and does not require
a Gemini API key.

Docker support provides an alternative way to run the application
locally and a portable foundation for future cloud deployments.

The current Render free instance may experience cold starts
and does not guarantee persistent local database storage.

## Privacy and Responsible AI

AI-generated explanations may contain inaccuracies and should be
verified using official Python documentation.

When Gemini is enabled, questions and recent conversation context
are sent to the Gemini API. Users should not submit sensitive or
personal information.

Live AI availability must comply with applicable Gemini API terms,
including age and regional restrictions.

See the [Gemini API Terms of Service](https://ai.google.dev/gemini-api/terms).

The public demonstration operates in reference mode without
sending questions to Gemini.

## Limitations

- Retrieval uses lexical matching rather than semantic embeddings.
- The retrieval evaluation dataset is relatively small.
- The initial Python runtime download requires an internet connection.
- AI availability depends on provider quotas and service availability.
- Browser-side code execution is not a complete security isolation system.
- Free cloud hosting may experience cold starts and usage restrictions.
- The default Docker configuration does not provide persistent storage.
- Production deployment requires additional hosting-specific security checks.
- The public demonstration does not enable live Gemini generation.

## Future Improvements

- Semantic retrieval using vector embeddings
- Expanded retrieval and AI response evaluation
- Python standard library tutorials
- Additional programming challenges
- Learning progress tracking
- Saved functions and bookmarks
- Improved accessibility testing
- Persistent cloud database integration
- Production deployment monitoring
- Automated Docker image testing in CI
- Stronger production sandboxing and security controls

## Developer

**Anaomy Somoll**

Computer Science Student  
Angelo State University

GitHub: https://github.com/anaomysomoll
