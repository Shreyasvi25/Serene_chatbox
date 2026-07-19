# Serene — AI Mental Health Chat Assistant

A compassionate AI-powered mental health companion with real-time streaming, crisis detection, and mood tracking.

---

## Features

- AI chat with empathetic responses (Claude claude-sonnet-4-6, streaming)
- Crisis detection with Indian helpline redirect (iCall, Vandrevala, AASRA, Snehi)
- Mood tracker with chart visualization (1–10 self-reported + AI-inferred)
- Session history with persistent conversations
- JWT authentication
- Server-Sent Events for real-time token streaming

---

## Tech Stack

| Layer     | Tech                          |
|-----------|-------------------------------|
| Frontend  | React + Vite + Zustand        |
| Backend   | Python + FastAPI              |
| Database  | PostgreSQL + SQLAlchemy       |
| AI        | Anthropic Claude API          |
| Auth      | JWT (python-jose + passlib)   |
| Charts    | Recharts                      |

---

## Project Structure

```
mental-health-chat/
├── backend/
│   ├── main.py                  # FastAPI app entry point
│   ├── models.py                # SQLAlchemy models
│   ├── database.py              # DB connection
│   ├── init_db.py               # One-time DB table creator
│   ├── requirements.txt
│   ├── .env.example
│   ├── routers/
│   │   ├── auth.py              # /auth/register, /auth/login
│   │   ├── chat.py              # /chat/session, /chat/message (SSE)
│   │   └── mood.py              # /mood/log, /mood/history, /mood/summary
│   └── services/
│       ├── claude_service.py    # Claude streaming + mood scoring
│       ├── crisis_detector.py   # Keyword + AI crisis detection
│       └── auth_utils.py        # JWT helpers
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── .env.example
    └── src/
        ├── App.jsx              # Router + protected routes
        ├── main.jsx             # React entry
        ├── index.css            # Global styles
        ├── store/
        │   └── index.js         # Zustand stores (auth, chat, mood)
        ├── services/
        │   └── api.js           # Axios instance + 401 interceptor
        └── components/
            ├── AuthPage.jsx     # Login + Register
            ├── ChatPage.jsx     # Main layout
            ├── ChatWindow.jsx   # Streaming chat UI
            ├── Sidebar.jsx      # Session list + navigation
            ├── MoodTracker.jsx  # Mood logging + chart
            └── CrisisAlert.jsx  # Helpline banner
```

---

## Setup Instructions

### Prerequisites
- Python 3.10+
- Node.js 18+
- PostgreSQL running locally or on a cloud provider (Supabase, Neon, Railway)
- Anthropic API key → https://console.anthropic.com

---

### 1. Clone & set up backend

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate      # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Set up environment variables
cp .env.example .env
# Edit .env and fill in:
#   ANTHROPIC_API_KEY=sk-ant-...
#   DATABASE_URL=postgresql://user:password@localhost:5432/mentalhealth
#   JWT_SECRET=any_long_random_string

# Create DB tables
python init_db.py

# Start the server
uvicorn main:app --reload --port 8000
```

Backend runs at: http://localhost:8000
API docs at:     http://localhost:8000/docs

---

### 2. Set up frontend

```bash
cd frontend

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# .env already has: VITE_API_URL=http://localhost:8000

# Start dev server
npm run dev
```

Frontend runs at: http://localhost:5173

---

## API Reference

### Auth
| Method | Endpoint         | Body                          | Returns          |
|--------|-----------------|-------------------------------|------------------|
| POST   | /auth/register  | name, email, password         | token, user      |
| POST   | /auth/login     | email, password               | token, user      |

### Chat
| Method | Endpoint                          | Description                |
|--------|----------------------------------|----------------------------|
| POST   | /chat/session                    | Create new session         |
| GET    | /chat/sessions                   | List user's sessions       |
| GET    | /chat/session/{id}/messages      | Get session history        |
| POST   | /chat/message                    | Send message (SSE stream)  |

### Mood
| Method | Endpoint              | Description                    |
|--------|-----------------------|-------------------------------|
| POST   | /mood/log             | Log a mood entry (1–10)       |
| GET    | /mood/history?days=30 | Fetch mood history            |
| GET    | /mood/summary         | Weekly average + trend        |

---

## SSE Event Format

The `/chat/message` endpoint streams Server-Sent Events:

```
data: {"type": "crisis", "data": {"is_crisis": true, "risk_level": "high", "helplines": [...]}}
data: {"type": "token",  "data": "I hear "}
data: {"type": "token",  "data": "that you're "}
data: {"type": "token",  "data": "going through a hard time..."}
data: {"type": "done",   "message_id": "uuid"}
```

---

## Crisis Detection Logic

1. Every user message is scanned against 15 crisis keyword patterns
2. On a keyword hit, Claude is called with a single-word prompt: `high / medium / low`
3. If `medium` or `high` → crisis event is saved to DB + helpline banner shown in UI
4. Claude still responds with a supportive message regardless

---

## Deployment (Production)

### Backend (Render / Railway)
```bash
# Build command
pip install -r requirements.txt

# Start command
uvicorn main:app --host 0.0.0.0 --port $PORT
```

Set environment variables in dashboard:
- `ANTHROPIC_API_KEY`
- `DATABASE_URL` (from Supabase/Neon)
- `JWT_SECRET`
- `FRONTEND_URL` (your Vercel URL)

### Frontend (Vercel / Netlify)
```bash
# Build command
npm run build

# Output directory
dist
```

Set environment variable:
- `VITE_API_URL` = your Render/Railway backend URL

---

## Common Issues

| Problem | Fix |
|---------|-----|
| CORS error on login | Set `FRONTEND_URL` in backend `.env` to exact frontend domain |
| "Not authenticated" on every request | Check `VITE_API_URL` doesn't have a trailing slash |
| Streaming not working | Ensure your reverse proxy (nginx/Render) doesn't buffer SSE |
| DB connection refused | Confirm `DATABASE_URL` uses `postgresql://` not `postgres://` |
| Claude API error | Verify `ANTHROPIC_API_KEY` is set and has credits |

---

## Important Disclaimer

Serene is an AI companion, not a licensed mental health service.
It does not replace therapy, psychiatry, or crisis intervention.
Always direct users in genuine crisis to professional services.
