# FleetPredict

FleetPredict is a predictive maintenance platform for vehicle fleets. It uses machine learning on telemetry and service history to forecast component failures before they happen, so operators can schedule maintenance proactively instead of reacting to breakdowns.

## What it does

- **Predicts failures**: ML models score each vehicle's risk of near-term component failure
- **Surfaces insights**: a web dashboard shows fleet-wide health, flagged vehicles, and recommended actions
- **Automates workflows**: alerts and maintenance tickets are triggered automatically when risk thresholds are crossed

## Who it's for

Fleet operators (logistics, transit, rental, commercial vehicles) who want to reduce downtime, extend asset life, and cut unplanned repair costs.

---

## Tech Stack

**Frontend**: Vue 3, Vite, Vuetify, Tailwind CSS, Pinia, Auth0, Mapbox GL, Chart.js

**Backend API**: Node 22, Fastify 5 (TypeScript), Zod, Supabase JS SDK, Redis

**ML Service**: Python 3.12, FastAPI, XGBoost, scikit-learn, Pandas

**Infrastructure**: Supabase (PostgreSQL), Redis, n8n, Nginx, Docker / Docker Compose

**Auth**: Auth0 (OAuth 2.0 / OIDC)

## Services & Ports

| Service                 | Port     | Access                               |
| ----------------------- | -------- | ------------------------------------ |
| Vue frontend (Vite dev) | 5173     | Browser                              |
| Fastify API             | 6007     | Internal (proxied via Nginx in prod) |
| FastAPI ML service      | 8000     | Internal                             |
| Redis                   | 6379     | Internal                             |
| n8n workflows           | 5678     | Internal                             |
| Nginx reverse proxy     | 80 / 443 | Public (prod only)                   |

## Prerequisites

**Tools**

- Node.js ≥ 22 + npm
- Python 3.12+
- Docker + Docker Compose v2

**External accounts** (credentials needed in `.env` files)

- [Supabase](https://supabase.com) — database
- [Auth0](https://auth0.com) — authentication
- [Mapbox](https://mapbox.com) — maps
- [OpenWeatherMap](https://openweathermap.org/api) — weather data

## Local Development

```bash
# 1. Install dependencies
cd fleetpredict-mono
npm install

# 2. Configure environment variables
#    Copy each .env.example → .env and fill in your credentials
cp services/javascript-fleetpredict-api/.env.example services/javascript-fleetpredict-api/.env
cp apps/vue-fleetpredict-web/.env.example apps/vue-fleetpredict-web/.env.development

# 3. Start the Vue frontend (http://localhost:5173)
npm run dev:web

# 4. Start the Fastify API (http://localhost:6007)
npm run dev:api

# 5. Start the ML service (http://localhost:8000)
cd services/fleetpredict-ml
pip install -r requirements.txt
uvicorn src.api:app --reload --port 8000

# 6. Start infrastructure (Redis + n8n)
cd fleetpredict-mono
docker compose up redis n8n
```

**Other npm scripts** (run from `fleetpredict-mono/`):

```bash
npm run build          # build all workspaces
npm run build:web      # build frontend only
npm run build:api      # build API only
npm run lint           # lint all workspaces
npm run test           # run unit tests
```

## Screenshots

<table>
  <tr>
    <td><img src="./resources/images/image.png" alt="Screenshot 1" width="100%"></td>
    <td><img src="./resources/images/image-1.png" alt="Screenshot 2" width="100%"></td>
  </tr>
  <tr>
    <td><img src="./resources/images/image-2.png" alt="Screenshot 3" width="100%"></td>
    <td><img src="./resources/images/image-3.png" alt="Screenshot 4" width="100%"></td>
  </tr>
  <tr>
    <td><img src="./resources/images/image-4.png" alt="Screenshot 5" width="100%"></td>
    <td></td>
  </tr>
</table>

---

_INFO3220 — Winter 2026, Section 4_
