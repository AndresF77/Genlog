# Cursor Main Prompt — Genlogs Portal Exercise

This is the prompt used to generate the Genlogs portal technical exercise project.

---

You are my senior full-stack engineer pair programmer.

Build a complete technical exercise project for the Genlogs portal using:

* Frontend: React + Vite + JavaScript
* Backend: FastAPI + Python
* No database required for the small app, but include a database design document
* Google Maps integration for city autocomplete and route display
* Mock carrier results based on origin and destination
* Spec-Driven Development approach
* Clean README, architecture docs, prompts/rules folder, and deployment instructions

The project should satisfy this exercise:

Genlogs collects highway camera images, detects license plates, USDOT numbers, truck IDs, and company logos, then integrates with the SAFER FMCSA API to associate detected USDOT numbers with carrier and vehicle records. The portal lets users enter an origin city and destination city to identify carriers moving the highest truck volume between those cities.

Implement a small portal simulation with these requirements:

1. Frontend page: Single page app with From city, To city, Search button; Google Maps Places autocomplete or fallback; show map with route alternatives and carrier list; loading and error states; clean professional UI.

2. Backend API: FastAPI endpoint for from_city/to_city; mock carrier rules for NYC–DC, SF–LA, and default; city alias normalization; CORS; health check; pytest tests.

3. SDD documentation: `/docs/spec.md` with product goal, functional/non-functional requirements, API contract, acceptance criteria, edge cases.

4. Architecture documentation: `/docs/architecture.md` with platform components, information flow, Mermaid diagram.

5. Database design: `/docs/database-design.md` with suggested tables, columns, relationships, indexes, scalability notes.

6. Implementation plan email: `/docs/implementation-plan-email.md`

7. Completion email: `/docs/completion-email.md`

8. Prompts and rules: `/prompts/cursor-main-prompt.md`, `/prompts/rules.md`

9. Project structure as specified with backend, frontend, docs, prompts, docker-compose, .gitignore.

10. README with overview, architecture summary, local run instructions, env vars, Google Maps setup, tests, deployment options, submission checklist.

11. API contract: POST /api/carriers/search with specified request/response shape.

12. Frontend: VITE_API_BASE_URL, VITE_GOOGLE_MAPS_API_KEY; fallback when key missing; validate cities before search.

13. Backend: Pydantic models, service layer, thin main.py, pytest for NYC–DC, SF–LA, default, alias normalization.

14. Deployment readiness: Dockerfiles, docker-compose.yml, local run verified.

After creating the project, review all files for consistency and ensure README commands work.
