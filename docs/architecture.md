# Genlogs Platform Architecture

This document describes the high-level architecture of the real Genlogs platform and how components interact. The portal exercise implements a simplified subset (web frontend + portal backend API with mock carrier data).

## High-Level Overview

Genlogs ingests highway camera imagery, runs computer vision pipelines to detect license plates, USDOT numbers, truck IDs, and company logos, then enriches detections via the FMCSA SAFER API. Aggregated route observations power analytics that identify carriers with the highest truck volume between city pairs, surfaced through the customer portal.

```mermaid
flowchart TB
    subgraph Ingestion
        CAM[Camera Ingestion Service]
        STORE[Image Storage]
    end

    subgraph Detection
        OCR[OCR / Object Detection Service]
        USDOT[USDOT Extraction Service]
    end

    subgraph Enrichment
        SAFER[SAFER FMCSA Integration]
        CARRIER[Carrier / Vehicle Data Service]
    end

    subgraph Analytics
        ROUTE_OBS[Route Observations]
        ROUTE_ANA[Route Analytics Service]
    end

    subgraph Portal
        API[Portal Backend API]
        WEB[Web Frontend]
        AUTH[Auth Module]
    end

    subgraph Ops
        OBS[Observability / Logging]
    end

    CAM --> STORE
    STORE --> OCR
    OCR --> USDOT
    USDOT --> SAFER
    SAFER --> CARRIER
    CARRIER --> ROUTE_OBS
    ROUTE_OBS --> ROUTE_ANA
    ROUTE_ANA --> API
    API --> WEB
    AUTH --> API
    AUTH --> WEB

    CAM -.-> OBS
    OCR -.-> OBS
    SAFER -.-> OBS
    API -.-> OBS
    WEB -.-> OBS
```

## Components

### Camera Ingestion Service

Pulls or receives image streams from highway cameras (FTP, RTSP, vendor APIs, edge agents). Validates payloads, assigns capture metadata (camera ID, timestamp, location), and queues images for storage and processing.

### Image Storage

Object storage (e.g., S3) for raw and processed images. Lifecycle policies tier cold data. Signed URLs for secure access from processing services.

### OCR / Object Detection Service

Runs ML models to detect license plates, USDOT numbers, truck IDs, and company logos. Outputs bounding boxes, confidence scores, and cropped regions for downstream extraction.

### USDOT Extraction Service

Specialized OCR and validation on detected USDOT regions. Normalizes format, validates checksum rules where applicable, and emits structured USDOT records linked to image captures.

### SAFER FMCSA Integration Service

Calls the FMCSA SAFER API to resolve USDOT numbers to carrier legal names, operating status, fleet size, and safety ratings. Caches responses to respect rate limits.

### Carrier / Vehicle Data Service

Canonical store for carriers and vehicles. Merges SAFER snapshots with internal detections. Handles deduplication, alias resolution, and historical carrier record tracking.

### Route Analytics Service

Aggregates `route_observations` (origin/destination inferred from camera geofences and timestamps) into `route_analytics` — e.g., trucks per day per carrier for a city pair over a time window.

### Portal Backend API

REST/GraphQL API for the web portal. Exposes carrier search by route, health checks, and (in production) auth-protected analytics endpoints.

### Web Frontend

React SPA for city-pair search, map visualization, and carrier result display. Consumes portal API; integrates Google Maps for autocomplete and routing.

### Auth Module

Identity provider integration (OAuth2/OIDC, API keys for B2B). Role-based access for internal vs. customer users. Audit logging for sensitive queries.

### Observability / Logging

Centralized logs, metrics, and traces. Dashboards for ingestion lag, detection accuracy, SAFER API latency, and portal API SLIs.

## Information Flow

1. **Capture** — Camera ingestion writes images to storage with metadata.
2. **Detect** — OCR service processes images; USDOT extraction produces structured detections.
3. **Enrich** — SAFER integration resolves USDOT → carrier; carrier service upserts records.
4. **Observe** — Detections correlated with camera locations and timestamps form route observations (vehicle seen at camera A, later at camera B → inferred corridor).
5. **Aggregate** — Route analytics rolls up observations into carrier volume metrics per city pair.
6. **Serve** — Portal API returns analytics; frontend renders map and carrier list.

## Exercise vs. Production

| Production Component | Exercise Implementation |
|---------------------|------------------------|
| Full detection pipeline | Mock carrier rules in `carrier_service.py` |
| PostgreSQL + analytics DB | No database; design doc only |
| SAFER API | Hardcoded carrier names per route |
| Auth | Not implemented |
| Portal API + Frontend | Fully implemented |

## Deployment Topology (Production Sketch)

- **Frontend**: CDN + static host (Vercel/Netlify)
- **Portal API**: Container service (ECS/Fly.io/Render)
- **Workers**: Queue-driven OCR and enrichment (Kubernetes/ECS)
- **Data**: PostgreSQL (transactional), Redis (cache), S3 (images)
- **Observability**: CloudWatch/Datadog, structured JSON logs

## Security Considerations

- Secrets in vault/env, never in source control
- CORS restricted to portal origin in production
- PII minimization for license plate data
- Rate limiting on portal and SAFER proxy endpoints
