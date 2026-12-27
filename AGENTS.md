# Monorepo Agent Instructions

# Architecture 
- `backend/`: Django 5 monolith (auth, billing, primary Postgres ORM).
- ``: FastAPI async API (AI pipelines, webhooks).
- `fauna_dashboard/`: React + Vite + TypeScript + Tailwind frontend.

Django handles auth, admin, and ORM models; FastAPI serves high-throughput async endpoints; React consumes FastAPI via generated OpenAPI types"