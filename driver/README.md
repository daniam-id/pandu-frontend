# Pandu.ai Driver App (Staging Folder)

> **Status:** Staging folder inside the Dispatcher frontend repo.  
> **Future:** Will be extracted to a dedicated repository (`pandu-driver-frontend`) once the scaffold stabilizes.

---

## Purpose

This folder houses the **Driver Mobile Web App** — the courier-facing interface for Pandu.ai.

While the Dispatcher Dashboard (`/` in the parent repo) is built for back-office dispatchers, the Driver App is built for field couriers on mobile browsers. It focuses on:

- Receiving assigned orders in real-time
- Turn-by-turn route guidance
- Updating delivery status (picked up, delivered, failed)
- Reporting road obstacles via photo + description
- Broadcasting live GPS location to the dispatcher

---

## Architecture

- **Type:** Standalone Vite + React 18 + TypeScript project
- **Styling:** Tailwind CSS (shares design tokens from `../DESIGN.md`)
- **State:** React hooks + Firestore `onSnapshot` listeners
- **Maps:** Google Maps JavaScript API (lightweight, no `@react-google-maps/api` if bundle-critical)
- **Forms:** `react-hook-form` + `zod`
- **Notifications:** Sonner toasts
- **Offline:** Graceful degradation (form state persists, syncs on reconnect)

---

## Port Assignment

| App | Port | Path |
|-----|------|------|
| Dispatcher Dashboard | `3000` | Parent repo root |
| Driver App | `3001` | `driver/` (this folder) |

---

## Roadmap to Extraction

1. Scaffold `driver/` (Vite + TS + Tailwind) — this folder
2. Implement MVP: orders list, status update, obstacle report, live location
3. Implement P2: turn-by-turn navigation, push notifications
4. **Extract** to `pandu-driver-frontend` repo:
   - `mv driver/ ../pandu-driver-frontend/`
   - `git init` + set new remote
   - Copy shared types/utils if needed, or publish a small `@pandu/shared-types` package

---

## Constraints

- **No AI logic on client** — same as dispatcher. All routing/reasoning is backend-only.
- **No direct Firestore writes** — reads via `onSnapshot`; writes go through REST API.
- **Mobile-first** — design for 320px–428px viewports first, tablet as secondary.
- **Geolocation required** — `navigator.geolocation.watchPosition` for live location sharing.

---

## Related Docs

- `../DESIGN.md` — Shared color tokens, typography, spacing
- `../AGENTS.md` — Coding conventions (functional components, header docs, Tailwind-only)
- `../technical_overview.md` — Backend API endpoints, data flow, Firebase structure
