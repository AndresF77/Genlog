# Database Design

This document proposes a relational schema for the production Genlogs platform. The portal exercise does not require a database; this design supports future implementation.

## Entity Relationship Overview

```mermaid
erDiagram
    cameras ||--o{ image_captures : produces
    image_captures ||--o{ detections : contains
    detections ||--o| license_plates : may_have
    detections ||--o| usdot_numbers : may_have
    usdot_numbers }o--|| carriers : resolves_to
    carriers ||--o{ vehicles : operates
    carriers ||--o{ carrier_snapshots : has_history
    image_captures ||--o{ route_observations : contributes
    route_observations }o--|| carriers : attributes
    route_observations ||--o{ route_analytics : aggregates_into
    users ||--o{ audit_logs : generates
```

---

## cameras

**Purpose:** Registry of highway cameras and their geographic/metadata configuration.

| Column | Type | Notes |
|--------|------|-------|
| id | UUID PK | |
| external_id | VARCHAR UNIQUE | Vendor camera identifier |
| name | VARCHAR | Human-readable label |
| latitude | DECIMAL(9,6) | |
| longitude | DECIMAL(9,6) | |
| highway | VARCHAR | e.g., I-95 |
| direction | VARCHAR | NB/SB/EB/WB |
| status | ENUM | active, inactive, maintenance |
| created_at | TIMESTAMPTZ | |
| updated_at | TIMESTAMPTZ | |

**Relationships:** One-to-many with `image_captures`.

**Indexes:** `(latitude, longitude)` for geo queries; `(status)` for active camera filters.

**Scalability:** Partition not required at moderate scale; read replicas for analytics queries.

---

## image_captures

**Purpose:** Individual frame or snapshot stored from a camera at a point in time.

| Column | Type | Notes |
|--------|------|-------|
| id | UUID PK | |
| camera_id | UUID FK → cameras | |
| captured_at | TIMESTAMPTZ | Camera timestamp |
| storage_uri | VARCHAR | S3 path |
| file_size_bytes | BIGINT | |
| processing_status | ENUM | pending, processing, complete, failed |
| created_at | TIMESTAMPTZ | Ingestion time |

**Relationships:** Belongs to `cameras`; has many `detections` and contributes to `route_observations`.

**Indexes:** `(camera_id, captured_at DESC)`; `(processing_status)` for worker queues.

**Scalability:** Time-based partitioning (monthly) on `captured_at` at high volume.

---

## detections

**Purpose:** Raw ML detection output for an image capture (plate, USDOT, logo, truck ID).

| Column | Type | Notes |
|--------|------|-------|
| id | UUID PK | |
| image_capture_id | UUID FK | |
| detection_type | ENUM | license_plate, usdot, logo, truck_id |
| confidence | DECIMAL(5,4) | 0–1 |
| bbox_json | JSONB | x, y, w, h |
| raw_text | VARCHAR | OCR output if applicable |
| created_at | TIMESTAMPTZ | |

**Relationships:** Belongs to `image_capture`; may link to `license_plates` or `usdot_numbers`.

**Indexes:** `(image_capture_id)`; `(detection_type, created_at)`.

**Scalability:** Archive old detections to cold storage; aggregate before delete.

---

## license_plates

**Purpose:** Normalized license plate records extracted from detections.

| Column | Type | Notes |
|--------|------|-------|
| id | UUID PK | |
| detection_id | UUID FK UNIQUE | |
| plate_number | VARCHAR | Normalized |
| state | CHAR(2) | US state code |
| hash | VARCHAR | Hashed for privacy-preserving lookup |

**Relationships:** One-to-one with qualifying `detections`.

**Indexes:** `(hash)`; `(state, plate_number)` with access controls.

**Scalability:** PII retention policies; encrypt at rest.

---

## usdot_numbers

**Purpose:** Validated USDOT numbers linked to detections and resolved carriers.

| Column | Type | Notes |
|--------|------|-------|
| id | UUID PK | |
| detection_id | UUID FK UNIQUE | |
| usdot_number | VARCHAR | Normalized digits |
| carrier_id | UUID FK → carriers | Nullable until SAFER resolve |
| resolved_at | TIMESTAMPTZ | |
| safer_raw_json | JSONB | Cached SAFER response |

**Relationships:** Belongs to `detection`; resolves to `carrier`.

**Indexes:** `(usdot_number)`; `(carrier_id)`.

**Scalability:** SAFER cache TTL; batch re-resolution on carrier updates.

---

## carriers

**Purpose:** Canonical carrier entity (from SAFER + internal enrichment).

| Column | Type | Notes |
|--------|------|-------|
| id | UUID PK | |
| usdot_number | VARCHAR UNIQUE | |
| legal_name | VARCHAR | |
| dba_name | VARCHAR | |
| operating_status | VARCHAR | |
| fleet_size | INTEGER | |
| safety_rating | VARCHAR | |
| updated_at | TIMESTAMPTZ | |

**Relationships:** Has many `vehicles`, `carrier_snapshots`, `route_observations`.

**Indexes:** `(usdot_number)`; `(legal_name)` trigram for search.

**Scalability:** Read-heavy; cache hot carriers in Redis.

---

## vehicles

**Purpose:** Individual truck/vehicle associated with a carrier when identifiable.

| Column | Type | Notes |
|--------|------|-------|
| id | UUID PK | |
| carrier_id | UUID FK | |
| unit_number | VARCHAR | Carrier internal ID |
| vin | VARCHAR | Nullable |
| plate_id | UUID FK → license_plates | Nullable |
| first_seen_at | TIMESTAMPTZ | |
| last_seen_at | TIMESTAMPTZ | |

**Relationships:** Belongs to `carrier`; optional link to `license_plates`.

**Indexes:** `(carrier_id)`; `(last_seen_at DESC)`.

**Scalability:** Soft-delete stale vehicles; partition by `last_seen_at` if needed.

---

## carrier_snapshots

**Purpose:** Historical point-in-time SAFER/carrier data for auditing and trend analysis.

| Column | Type | Notes |
|--------|------|-------|
| id | UUID PK | |
| carrier_id | UUID FK | |
| snapshot_at | TIMESTAMPTZ | |
| payload_json | JSONB | Full SAFER snapshot |
| fleet_size | INTEGER | Denormalized |

**Relationships:** Many snapshots per `carrier`.

**Indexes:** `(carrier_id, snapshot_at DESC)`.

**Scalability:** Retention policy (e.g., 24 months); compress JSONB.

---

## route_observations

**Purpose:** Inferred movement event — carrier/vehicle observed on a corridor between regions.

| Column | Type | Notes |
|--------|------|-------|
| id | UUID PK | |
| carrier_id | UUID FK | |
| vehicle_id | UUID FK | Nullable |
| origin_region | VARCHAR | City/metro normalized |
| destination_region | VARCHAR | |
| observed_at | TIMESTAMPTZ | |
| image_capture_id | UUID FK | Source capture |
| confidence | DECIMAL(5,4) | Inference confidence |

**Relationships:** Links `carrier`, optional `vehicle`, and `image_capture`.

**Indexes:** `(origin_region, destination_region, observed_at)`; `(carrier_id, observed_at)`.

**Scalability:** High write volume; batch ETL into `route_analytics`; partition by month.

---

## route_analytics

**Purpose:** Pre-aggregated metrics for portal queries (trucks per day by carrier and city pair).

| Column | Type | Notes |
|--------|------|-------|
| id | UUID PK | |
| origin_city | VARCHAR | Normalized |
| destination_city | VARCHAR | Normalized |
| carrier_id | UUID FK | |
| trucks_per_day | DECIMAL(10,2) | Rolling average |
| window_start | DATE | Aggregation window |
| window_end | DATE | |
| computed_at | TIMESTAMPTZ | |

**Relationships:** Derived from `route_observations`; serves portal API.

**Indexes:** UNIQUE `(origin_city, destination_city, carrier_id, window_start, window_end)`; `(origin_city, destination_city, trucks_per_day DESC)`.

**Scalability:** Materialized aggregates refreshed by scheduled jobs; portal reads this table exclusively.

---

## users

**Purpose:** Portal user accounts and roles.

| Column | Type | Notes |
|--------|------|-------|
| id | UUID PK | |
| email | VARCHAR UNIQUE | |
| password_hash | VARCHAR | Or external IdP subject |
| role | ENUM | admin, analyst, customer |
| created_at | TIMESTAMPTZ | |
| last_login_at | TIMESTAMPTZ | |

**Relationships:** Generates `audit_logs`.

**Indexes:** `(email)`.

**Scalability:** Standard auth patterns; SSO in enterprise deployments.

---

## audit_logs

**Purpose:** Compliance and security audit trail for sensitive actions.

| Column | Type | Notes |
|--------|------|-------|
| id | UUID PK | |
| user_id | UUID FK | Nullable for system actions |
| action | VARCHAR | e.g., carrier_search |
| resource | VARCHAR | |
| metadata_json | JSONB | Query params, IP, etc. |
| created_at | TIMESTAMPTZ | |

**Relationships:** Optional link to `users`.

**Indexes:** `(user_id, created_at DESC)`; `(action, created_at)`.

**Scalability:** Append-only; archive to object storage after retention period.

---

## Notes on Scalability

- **Write path:** Camera ingestion and detections are the highest volume; use queues and horizontal workers.
- **Read path:** Portal queries hit `route_analytics` pre-aggregates, not raw observations.
- **Caching:** Redis for SAFER responses and hot route analytics.
- **Multi-tenancy:** Optional `tenant_id` on users and audit_logs for B2B customers.
