# Coding Rules — Genlogs Portal

## General

- Follow Spec-Driven Development: read `/docs/spec.md` before changing behavior.
- Keep changes focused; avoid unrelated refactors.
- Prefer simple, production-minded code over clever abstractions.

## Clean Code

- Use small functions with a single responsibility.
- Use readable names for variables, functions, and components.
- Add comments only where logic is non-obvious (e.g., alias normalization rules).

## Backend

- API contract first: define Pydantic models before implementing routes.
- Keep `main.py` thin; business logic lives in `services/`.
- No hardcoded API keys or secrets — environment variables only.
- Write pytest tests for carrier matching and city normalization.
- Run tests before finalizing backend changes.

## Frontend

- Keep API calls in `api.js`.
- Keep map logic inside `RouteMap.jsx`.
- Use small React components (`CitySearchForm`, `CarrierList`, `RouteMap`).
- Always show loading and error states for async operations.
- Validate user input before calling the backend.

## Security

- Never commit `.env` files or API keys.
- Use `.env.example` to document required variables.
- Restrict CORS origins in production (exercise uses `*` for local dev convenience).

## Documentation

- Update README when commands, env vars, or setup steps change.
- Keep architecture and database docs accurate for hiring manager review.
- Store prompts and rules in `/prompts`.

## Testing

- Backend: `pytest` from the `backend/` directory.
- Cover NYC→DC, SF→LA, default route, and alias normalization.
- Do not break existing tests when adding features.

## Git & Deployment

- Do not deploy automatically unless requested.
- Ensure Docker builds and docker-compose work locally.
- Document deployment steps for Vercel/Netlify (frontend) and Render/Fly.io/ECS (backend).
