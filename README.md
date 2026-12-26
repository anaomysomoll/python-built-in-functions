# Python Learning Platform with AI Tutor

An interactive full-stack educational web application for learning Python
built-in functions, practicing programming, and receiving AI-assisted explanations.

The platform combines an interactive Python reference, coding exercises,
a browser-based Python playground, and a retrieval-augmented AI tutor.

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

    C --> A[FastAPI Backend]
    A --> S[Security Middleware]
    S --> K[Knowledge Retriever]
    K --> D[Local Knowledge Base]

    K --> L[SQLite Rate Limiter]
    L --> G[Google Gemini]
    L --> B[Local Reference Fallback]
    G --> B
    G --> F
    B --> F
```

The Python playground executes student code in the browser rather than
sending it to the backend for execution.

The AI tutor sends questions to the backend, retrieves relevant Python
function information, and supplies that information as context to Gemini
when live AI is enabled.

## Retrieval-Augmented Generation

The RAG system follows these steps:

1. Receive the student's question.
2. Identify relevant Python built-in functions.
3. Retrieve information from the local knowledge base.
4. Combine the retrieved information with the question and recent conversation.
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
- Persistent SQLite-based AI usage tracking
- Four Gemini calls per minute per client IP
- Thirty Gemini calls globally per rolling 24 hours
- Bounded API retries
- Configurable Gemini shutdown switch
- Safe rendering of AI-generated responses
- Browser-side Python execution
- Local reference fallback

Persistent usage tracking depends on the SQLite database surviving
server restarts and redeployments.

The stricter Content Security Policy is currently in report-only mode
to evaluate compatibility with the browser-based Python runtime.

## Project Structure

```text
BasicPythonFunctions/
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
├── .gitignore
└── README.md
```

## Run Locally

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

## Privacy and Responsible AI

AI-generated explanations may contain inaccuracies and should be
verified using official Python documentation.

When Gemini is enabled, questions and recent conversation context
are sent to the Gemini API. Users should not submit sensitive or
personal information.

Live AI availability must comply with applicable Gemini API terms,
including age and regional restrictions.

See the [Gemini API Terms of Service](https://ai.google.dev/gemini-api/terms).

## Limitations

- Retrieval uses lexical matching rather than semantic embeddings.
- The retrieval evaluation dataset is relatively small.
- The initial Python runtime download requires an internet connection.
- AI availability depends on provider quotas and service availability.
- Browser-side code execution is not a complete security isolation system.
- Production deployment requires additional hosting-specific security checks.

## Future Improvements

- Semantic retrieval using vector embeddings
- Expanded retrieval and AI response evaluation
- Python standard library tutorials
- Additional programming challenges
- Learning progress tracking
- Saved functions and bookmarks
- Improved accessibility testing
- Public cloud deployment
- Stronger production sandboxing and security controls

## Developer

**Anaomy Somoll**

Computer Science Student  
Angelo State University

GitHub: https://github.com/anaomysomoll