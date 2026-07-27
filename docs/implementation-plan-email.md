# Implementation Plan — Genlogs Portal Exercise

**To:** Hiring Manager  
**From:** [Your Name]  
**Subject:** Genlogs Portal Technical Exercise — Implementation Plan  
**Date:** [Date]

---

Dear [Hiring Manager Name],

Thank you for the opportunity to complete the Genlogs portal technical exercise. Below is my proposed implementation plan. I will begin active development upon your confirmation (green light).

## Scope Summary

Deliver a small full-stack portal simulation that lets users search by origin/destination city to view mock carrier volume data and route maps, backed by a FastAPI service with spec-driven documentation and deployment-ready containerization.

## Implementation Plan

### Phase 1 — Specification & Project Setup (1–2 hours)

- Author `/docs/spec.md` with functional/non-functional requirements, API contract, acceptance criteria, and edge cases.
- Scaffold repository structure: `backend/`, `frontend/`, `docs/`, `prompts/`.
- Configure `.gitignore`, environment examples, and Cursor/project rules.

### Phase 2 — Backend API (2–3 hours)

- Implement FastAPI app with Pydantic models and thin routes.
- Build `carrier_service.py` with city normalization and route-based mock carrier logic.
- Add CORS, health check endpoint, and pytest coverage for all matching rules.

### Phase 3 — Frontend Portal (3–4 hours)

- React + Vite SPA with city search form, Google Maps autocomplete (with fallback), route map, and carrier list.
- API client module, loading/error states, and client-side validation.
- Polished, responsive UI.

### Phase 4 — Documentation & Architecture (2–3 hours)

- Architecture document with Mermaid diagram for the real Genlogs platform.
- Database design document for production-scale schema.
- README with local run instructions, env vars, and deployment guides.

### Phase 5 — Containerization & Verification (1–2 hours)

- Dockerfiles for backend and frontend; `docker-compose.yml` for local stack.
- End-to-end smoke test of search flows and test suite execution.
- Final consistency review against spec acceptance criteria.

## Estimated Timeline

| Phase | Estimate |
|-------|----------|
| Setup & spec | 1–2 hours |
| Backend | 2–3 hours |
| Frontend | 3–4 hours |
| Documentation | 2–3 hours |
| Docker & QA | 1–2 hours |
| **Total** | **9–14 hours** |

**Target delivery:** [Day, Month Date, Year] by [Hour:Minute] [Timezone]

## Deliverables

- GitHub repository URL (private or public per your preference)
- Deployed frontend URL (Vercel/Netlify)
- Deployed backend URL (Render/Fly.io/AWS ECS)
- Completion email with actual time spent and any notes on estimate variance

## Assumptions

- Mock carrier data per exercise specification; no live FMCSA SAFER integration required.
- Google Maps API key provided by me or exercise allows fallback without key.
- No production database required for the exercise build.

## Next Steps

Please reply with a green light to proceed. Upon confirmation, I will start Phase 1 and share progress or the completed repository by the target delivery date above.

Best regards,  
[Your Name]  
[Email]  
[Phone — optional]
