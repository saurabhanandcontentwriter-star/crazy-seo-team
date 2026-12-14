# AgentVerse AI MVP — Technical Notes

## Implemented
- Isolated Next.js frontend under frontend/.
- FastAPI backend under backend/.
- Registration and login with password hashing and signed bearer tokens.
- User-owned task history and approval records.
- Five specialist agents plus a Master Agent.
- Optional OpenAI Responses API text generation; demo mode when no key is configured.

## Deliberate MVP limits
- SQLite is for local development only.
- The browser currently stores a bearer token in localStorage; production should use secure HttpOnly cookies and CSRF controls.
- No email verification, password reset, billing, background queue, external integrations, or admin console yet.
- Approval endpoints record a decision only. They do not execute an external action.
- Model calls are synchronous and need quotas, timeouts, retries, cost controls, and background execution before launch.

## Multi-tenant safety
Tasks and approvals are always queried by the authenticated user ID. Do not add an integration tool without server-side authorization, explicit scopes, audit logging, and per-action approval for sensitive operations.
