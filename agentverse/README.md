# AgentVerse AI MVP

Standalone SaaS app added alongside the existing Crazy SEO Team Vite app. Existing root files are untouched.

## Backend
cd agentverse/backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --port 8000

## Frontend
cd agentverse/frontend
cp .env.example .env.local
npm install
npm run dev

Open http://localhost:3000 and register an account. API docs: http://localhost:8000/docs.

Set OPENAI_API_KEY in backend/.env to enable real model-generated drafts. Without it, the app clearly labels responses as demo mode. No external services are modified.

Before production: replace SQLite with managed PostgreSQL, use secure HttpOnly cookie sessions, add email verification/password reset, rate limits, tenant-isolation tests, secret management, usage quotas, monitoring, backups, and a security review. External or irreversible actions must remain disabled until explicit approval and integration-specific authorization exist.
