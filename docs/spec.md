# Genlogs Portal — Product Specification

## Product Goal

Build a small portal simulation that lets users enter an origin city and destination city to identify carriers moving the highest truck volume between those cities. This exercise mirrors the real Genlogs platform workflow: highway camera ingestion, detection of USDOT numbers and carrier identifiers, FMCSA SAFER integration, and route-based carrier analytics surfaced through a web portal.

## Functional Requirements

### FR-1: City Search Form

- The portal provides a single-page application with **From city**, **To city**, and **Search** fields.
- Google Maps Places autocomplete is used when `VITE_GOOGLE_MAPS_API_KEY` is configured.
- When the API key is missing, plain text inputs with validation still allow search.

### FR-2: Route Display

- After a successful search, display a Google Map showing driving route alternatives between the two cities.
- When Google Maps is unavailable, show a fallback link to open directions in Google Maps.

### FR-3: Carrier Results

- After search, display a list of carriers returned by the backend API with name and trucks per day.
- Results are ordered by trucks per day (descending).

### FR-4: Backend Carrier Matching

- `POST /api/carriers/search` accepts `from_city` and `to_city`.
- City names are normalized using alias rules (NYC → New York City, SF → San Francisco, etc.).
- Route-specific mock data is returned for known city pairs; a default list is returned for all other pairs.

### FR-5: Health Check

- `GET /health` returns `{ "status": "ok" }`.

### FR-6: Loading and Error States

- Frontend shows loading indicator during API calls.
- Validation errors (empty cities) and API errors are displayed to the user.

## Non-Functional Requirements

### NFR-1: Spec-Driven Development

- Implementation follows this specification and acceptance criteria.
- API contract is defined before implementation.

### NFR-2: Security

- No hardcoded API keys or secrets.
- All configuration via environment variables.

### NFR-3: Maintainability

- Backend uses thin routes, Pydantic models, and a service layer.
- Frontend uses small, focused React components.

### NFR-4: Testability

- Backend includes pytest tests for normalization and carrier matching logic.

### NFR-5: Deployment Readiness

- Dockerfiles and docker-compose for local and containerized runs.
- Documentation for Vercel/Netlify (frontend) and Render/Fly.io/AWS ECS (backend).

## API Contract

### POST /api/carriers/search

**Request**

```json
{
  "from_city": "New York City",
  "to_city": "Washington DC"
}
```

**Response (200)**

```json
{
  "from_city": "New York City",
  "to_city": "Washington DC",
  "carriers": [
    {
      "name": "Knight-Swift Transport Services",
      "trucks_per_day": 10
    }
  ]
}
```

**Error (400)**

```json
{
  "detail": "Both from_city and to_city are required"
}
```

### GET /health

**Response (200)**

```json
{
  "status": "ok"
}
```

## Carrier Matching Rules

| Route | Carriers |
|-------|----------|
| New York City ↔ Washington DC | Knight-Swift (10), J.B. Hunt (7), YRC Worldwide (5) |
| San Francisco ↔ Los Angeles | XPO Logistics (9), Schneider (6), Landstar Systems (2) |
| Any other pair | UPS Inc. (11), FedEx Corp (9) |

### City Alias Normalization

| Input aliases | Normalized |
|---------------|------------|
| NYC, New York, New York City | New York City |
| Washington, Washington DC, Washington D.C. | Washington DC |
| SF, San Francisco | San Francisco |
| LA, Los Angeles | Los Angeles |

## Acceptance Criteria

- [ ] User can enter origin and destination cities and click Search.
- [ ] Empty city fields show a validation error without calling the API.
- [ ] NYC → Washington DC returns the three specified carriers with correct volumes.
- [ ] SF → LA returns the three specified carriers with correct volumes.
- [ ] Any other city pair returns UPS and FedEx with correct volumes.
- [ ] City aliases (NYC, SF, LA, Washington D.C.) are normalized correctly.
- [ ] Route map displays after search when Google Maps key is present.
- [ ] Fallback map link displays when Google Maps key is absent.
- [ ] Loading spinner appears during search.
- [ ] API errors are shown to the user.
- [ ] `GET /health` returns 200 with `{ "status": "ok" }`.
- [ ] Backend tests pass via `pytest`.
- [ ] App runs locally via documented README steps.

## Edge Cases

| Case | Expected Behavior |
|------|-------------------|
| Empty or whitespace-only city | Frontend validation error; backend returns 400 if bypassed |
| Unknown city names | Default carrier list returned |
| Reverse route (DC → NYC) | Same carriers as NYC → DC |
| Missing Google Maps API key | Text inputs + fallback Google Maps link |
| Google Maps script load failure | Error message + fallback link |
| Backend unreachable | Frontend shows network/API error |
| Case-insensitive aliases | Normalized to canonical city name |
| Extra whitespace in city input | Trimmed before processing |
