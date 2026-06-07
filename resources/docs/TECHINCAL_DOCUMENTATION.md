# FleetPredict – Technical Documentation

## Table of Contents

- [System Architecture](#system-architecture)
  - [Architecture Layers](#architecture-layers)
  - [Data Flow](#data-flow)
  - [Authentication Flow](#authentication-flow)
  - [Role-Based Access Control (RBAC)](#role-based-access-control-rbac)
  - [External Integrations](#external-integrations)
  - [Deployment & Infrastructure](#deployment--infrastructure)
  - [Key Design Decisions](#key-design-decisions)
  - [Technology Stack Summary](#technology-stack-summary)

---

## System Architecture

FleetPredict is built as a modern, distributed system with eight core layers. Each layer has a specific responsibility. This allows development to be independent, efficient, and maintainable.

---

## Architecture Layers

### 1. Client — Vue.js

The frontend is a Web App built with **Vue.js** framework, **Vuetify** as our main component library, and **Tailwind CSS** to complement Vuetify.

**What it does:**

- Provides the user interface
- Collects input (trip details, vehicle info, report parameters)
- Displays results in structured form (dashboards, predictions, reports)

---

### 2. Identity — Auth0

Auth0 is the identity layer responsible for all authentication and authorization for both the client layer and API Gateway layer.

**What it does:**

- Manages user login and logout via the OAuth 2.0 / OIDC redirect flow
- Issues signed JWTs (access tokens) scoped to the FleetPredict API audience
- The Vue.js client uses `@auth0/auth0-vue` to initiate logins and silently refresh tokens
- The Fastify API verifies every incoming JWT against Auth0's JWKS endpoint before processing any request

---

### 3. API Gateway — Fastify

The backend API is built using **Fastify**, a high-performance Node.js framework. It manages communication between different components of the system and dispatches events based on user interactions.

**What it does:**

- Verifies Auth0 JWTs on every request
- Validates incoming requests
- Reads and writes trip and prediction data to the database
- Caches frequently accessed data and queues async jobs via Redis
- Returns responses to the client

**Key responsibilities:**

- JWT verification and role-based authorization using Auth0 token claims
- CRUD operations for trips, vehicles, and organizations
- Error handling with structured error responses
- Request routing and middleware pipeline

---

### 4. Cache / Queue — Redis

Redis serves as both a caching layer and a job queue.

**What it does:**

- Caches frequently accessed data to reduce database load
- Queues asynchronous jobs (data collection, cleaning, prediction runs)
- Triggers workflow orchestration when new jobs are enqueued

---

### 5. Workflow Orchestration — n8n

n8n is the workflow automation engine that coordinates all backend data pipelines.

**What it does:**

- Listens for triggers from Redis
- Coordinates three core workflows:

| Workflow | Purpose                                                                           |
| -------- | --------------------------------------------------------------------------------- |
| Collect  | Fetches external data (weather, fuel prices) and stores raw trip data in Supabase |
| Clean    | Calls data processing scripts to clean and validate data                          |
| Predict  | Triggers the ML service for predictions and sends notifications                   |

Each workflow runs independently and can be monitored, retried, or scheduled through n8n.

---

### 6. Data Processing — Pandas

The data processing layer transforms raw data into clean, validated datasets ready for ML predictions.

**Pipeline stages:**

| Stage             | Tool     | Purpose                                     |
| ----------------- | -------- | ------------------------------------------- |
| Transformation    | Pandas   | Data transformation and feature engineering |
| Schema Validation | Pydantic | Ensures data conforms to expected schemas   |

Once data passes validation, cleaned data is stored back in Supabase.

---

### 7. ML Service — FastAPI

A dedicated FastAPI microservice handles all machine learning predictions.

**What it does:**

- Receives prediction requests from n8n workflows
- Runs trained ML models against cleaned trip and vehicle data
- Produces predictions including:
  - **Maintenance risk tier** — Healthy, Maintenance Recommended, or Maintenance Required based on predicted maintenance probability
  - **Confidence probability** — a 0.0 to 1.0 probability score indicating how likely the vehicle needs maintenance
  - **Cost forecasts** — projected maintenance costs based on risk tier and vehicle history
- Stores prediction results in Supabase for the client to display

---

### 8. Data Storage — Supabase

Supabase is the central data store, providing a PostgreSQL database. User identity is managed by Auth0; Supabase is used purely for data persistence.

---

## Data Flow

### User-Initiated Flow (Real-Time)

1. User logs a trip or adds a vehicle in the Vue.js client
2. Request hits the Fastify API, which authenticates and validates it
3. Data is written to Supabase
4. Response is returned to the user immediately

### Background Processing Flow (Async)

1. Fastify enqueues a job in Redis
2. Redis triggers an n8n workflow
3. n8n runs the appropriate pipeline:
   - **Collect** — pulls external data from Weather and Fuel APIs, stores raw data in Supabase
   - **Clean** — runs data through Pandas, stores cleaned data in Supabase
   - **Predict** — sends cleaned data to the FastAPI ML service, which runs models and stores predictions in Supabase
4. Predictions become available on the user's dashboard

---

## Authentication Flow

1. User clicks **Log in** on the Vue.js client
2. Client redirects to Auth0 (OAuth 2.0 / OIDC)
3. User authenticates with their credentials
4. Auth0 issues a signed JWT access token scoped to the FleetPredict API audience
5. Client stores the token and attaches it as `Authorization: Bearer <token>` on every API request
6. Fastify verifies the JWT signature against Auth0's JWKS endpoint
7. Route-level access is enforced based on the role before the request is handled

---

## Role-Based Access Control (RBAC)

| Action                      | Owner | Admin | Member |
| --------------------------- | :---: | :---: | :----: |
| View dashboard              |   ✓   |   ✓   |   ✓    |
| View member portal          |   ✓   |   ✓   |   ✓    |
| Add / edit vehicles         |   ✓   |   ✓   |   ✓    |
| Delete vehicles             |   ✓   |   ✓   |        |
| Log trips                   |   ✓   |   ✓   |   ✓    |
| View all trips              |   ✓   |   ✓   |        |
| View own trips              |   ✓   |   ✓   |   ✓    |
| Perform safety checks       |   ✓   |   ✓   |   ✓    |
| Add maintenance records     |   ✓   |   ✓   |   ✓    |
| Manage organization members |   ✓   |   ✓   |        |
| View predictions            |   ✓   |   ✓   |   ✓    |

---

## External Integrations

| Service        | Purpose                                                                                |
| -------------- | -------------------------------------------------------------------------------------- |
| Auth0          | Identity provider — user login, JWT issuance, role management                          |
| Supabase       | PostgreSQL database and storage                                                        |
| Mapbox         | Map rendering and location geocoding for trip routes                                   |
| Weather API    | Provides weather conditions at the time of a trip, used as a feature in ML predictions |
| Fuel Price API | Provides current fuel price data, used for cost forecasting in ML models               |

---

## Deployment & Infrastructure

The frontend is containerized using a multi-stage Docker build:

- **Stage 1 (Build)** — Node.js 22 Alpine compiles the Vue.js app
- **Stage 2 (Serve)** — Nginx Alpine serves the compiled static files

All routes fall back to `index.html` via Nginx config, enabling client-side routing.

The backend services (Fastify API, Redis, n8n, FastAPI ML service, data processing scripts) are each deployed as independent containers. The monorepo build context is required for the frontend Docker build to resolve the shared `@fleetpredict/shared` workspace package.

---

## Key Design Decisions

**Why a separate FastAPI ML service instead of running models inside Fastify:**
ML models are CPU/memory intensive and have a Python-native ecosystem (scikit-learn, pandas, numpy). Keeping them in a dedicated FastAPI service isolates that workload, lets the Python environment scale independently, and keeps the Node.js API layer lean.

**Why n8n for orchestration instead of custom queue workers:**
n8n provides a visual workflow editor, built-in retry logic, scheduling, and monitoring without writing custom worker code. This makes the three pipelines (Collect, Clean, Predict) easy to inspect, debug, and modify without deploying new code.

**Why Redis:**
Using Redis for both caching and queuing avoids introducing a second messaging system (e.g., RabbitMQ or SQS). For FleetPredict's workload, Redis pub/sub and lists are sufficient for job queuing, and the same instance handles response caching — keeping infrastructure simple.

---

## Technology Stack Summary

| Layer           | Technology                    |
| --------------- | ----------------------------- |
| Frontend        | Vue.js, Vuetify, Tailwind CSS |
| Identity        | Auth0                         |
| API             | Fastify                       |
| Cache / Queue   | Redis                         |
| Orchestration   | n8n                           |
| Data Processing | Pandas, Pydantic              |
| ML Service      | FastAPI                       |
| Database        | Supabase (PostgreSQL)         |
