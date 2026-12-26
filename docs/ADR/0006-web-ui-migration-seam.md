# ADR 0006: Keep the existing web UI and migrate it through an API seam

## Status

Accepted, migration done (2026-12-21)

## Context

The existing React UI is a complete single-clinic prototype. It uses `localStorage` and `BroadcastChannel` for patients, appointments, visits, finance, and operations, and it had demo login accounts. The request is to keep the working UI and design and connect it to the real API, not to rewrite it.

## Decision

- Keep the design, layout, and screens.
- Replace the demo login with real API authentication: one-time owner setup, login, logout, session restore through `/api/v1/me`, and clinic settings loading through `/api/v1/settings`.
- Add a typed API client (`src/lib/dentalpro-api.ts`) covering every `/api/v1` endpoint, and a real private-channel Echo/Sockudo client (`src/lib/dentalpro-realtime.ts`).
- Do the data migration screen by screen through that client. Do not silently show browser data as if it came from the server.

## Consequences (current state, stated plainly)

- Done and build-verified: login, owner setup, logout, session restore, clinic settings, API client, realtime client, typecheck, production build.
- Done (2026-12-21): all clinic screens in `src/App.tsx` now run through `src/lib/clinic-data.ts`. Each screen is hydrated from `/api/v1` and every mutation calls the API, then reloads the snapshot. `localStorage` and `BroadcastChannel` are no longer used for clinic records. Realtime events trigger a reconcile through the API; they are not the source of truth.
- Patient document binaries still live in browser IndexedDB (`modules/clinic-file-store.ts`), while metadata and SHA-256 are stored on the server. A full server-side file upload is still to do.
- Known gaps: no manual "other income" endpoint; daily closing opening cash is sent as `0.00`; the closing lock is checked on the client; realtime needs Sockudo (not running on this machine).
- Verified on 2026-12-21: typecheck, production build, live API smoke for the new endpoints, and a browser login that loaded PostgreSQL data and created an appointment through the UI. The other mutation paths were typechecked and code-reviewed but not each clicked in the browser.
