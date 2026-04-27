# Workspace

## Overview

Kaam (काम) — a daily wage work-finder web app for India. Anyone can post short-term work openings (plumbing, electrical, washing, cleaning, etc.) with a daily wage in rupees, and people looking for daily work can browse jobs and call the poster directly. UI is bilingual (English + Hindi) and icon-driven so it's usable by people with limited literacy.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React + Vite + Tailwind v4 + wouter + TanStack Query + lucide-react + framer-motion
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Artifacts

- `artifacts/kaam` — the web frontend (React + Vite). Mounted at `/`.
- `artifacts/api-server` — Express API. Mounted at `/api`.
- `artifacts/mockup-sandbox` — design canvas (not used by the app).

## Data Model

`jobs` table: id (uuid), title, description, category (slug), wage_per_day (₹/day), city (slug, default `other`), location, contact_name, contact_phone, workers_needed, posted_at.

Categories and cities are static, server-side lists:
- Categories: `artifacts/api-server/src/lib/categories.ts` — slug, English name, Hindi name, lucide icon.
- Cities: `artifacts/api-server/src/lib/cities.ts` — 25 major Indian cities + `other`, each with bilingual name and lat/lng for nearest-city detection.

## API Endpoints

- `GET /api/healthz`
- `GET /api/categories`
- `GET /api/cities`
- `GET /api/jobs?city=&category=&location=`
- `POST /api/jobs` (city is required)
- `GET /api/jobs/:id`
- `GET /api/jobs/summary?city=` — totals + jobs-by-category + top locations
- `GET /api/jobs/recent?city=` — most recent 8 jobs

## Frontend: City Selection

The user picks a city once on first launch (`CityProvider` + `CityPicker` modal). Choice is saved in `localStorage` under `kaam.city.slug`. The picker offers a "Use my location" button that uses `navigator.geolocation` and finds the nearest city by Haversine distance against the static city list — no external geocoding API. The current city is shown as a chip on Home and Find Work, tapping it reopens the picker. All listing/summary/recent queries are filtered to the selected city, and the post-job form requires a city (defaulting to the user's current city).

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
