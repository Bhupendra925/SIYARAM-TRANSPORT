# SIYARAM TRANSPORT — Product Requirements Document

## Original Problem Statement
Build a transport/trucking website for **SIYARAM TRANSPORT** (Katangi Bypass, Jabalpur):
1. Homepage with company name, address, CTAs (Register Your Truck, Find Available Trucks, Post Your Load/Maal Dein).
2. Truck registration form (driver name, mobile, truck number, truck type, truck length feet, weight capacity tonnes, current location, preferred destination, available from date, notes).
3. Load posting form (goods type, weight/quantity, pickup, drop, pickup date, truck type required, contact number, rate optional).
4. Confirmation screen with "Send via WhatsApp" wa.me/918959871787 pre-filled with details.
5. Auto email to vickysondhiya075@gmail.com on new registration.
6. Listing page with cards + filters (location, destination, type, capacity for trucks; pickup/drop/date for loads) + click-to-call + WhatsApp.
7. Admin dashboard (password protected) — view/approve/edit/delete + notification badge.
8. Contact page.
Design: mobile-first, professional, orange/blue theme, Hindi + English.

## User Personas
- **Truck Owner / Driver**: Wants to publish truck availability quickly on mobile; needs big tap targets and Hindi cues.
- **Load Provider (Shipper)**: Wants to post a load and get calls/WhatsApp from truck owners.
- **Admin (Company Owner)**: Wants to moderate listings and monitor new entries.

## Core Requirements (Static)
- Mobile-first UI, sunlight-readable, high contrast.
- Orange #E85D25 (CTAs) + Deep Blue #0C447C (headers/nav) palette.
- Bilingual micro-copy (Hindi + English).
- WhatsApp deep-link with pre-filled text on submit + on each listing card.

## Architecture
- **Backend**: FastAPI (`/app/backend/server.py`) + MongoDB (motor). All routes under `/api`. UUID-based IDs, ISO datetime strings.
- **Frontend**: React + React Router + Tailwind + Shadcn UI + Sonner. Barlow Condensed (headings) + Hind (body).
- **Env**: `REACT_APP_BACKEND_URL` (frontend), `MONGO_URL` + `DB_NAME` (backend).

## Phase 1 — Implemented (Feb 11, 2026)
- Homepage `/` with hero, 3 CTAs, "How it works" + bottom CTA.
- Truck registration `/register-truck` with validation → `POST /api/trucks`.
- Load posting `/post-load` with validation → `POST /api/loads`.
- Confirmation `/confirmation` with pre-filled `wa.me/918959871787` button.
- Public listings `/listings` (tabs Trucks/Loads) with filters + call/WhatsApp on each card.
- Contact `/contact` with address, phone, email, Google Maps iframe.
- Backend endpoints: `GET /api/`, `POST/GET /api/trucks`, `POST/GET /api/loads`, `GET /api/stats`.
- End-to-end verified by testing agent (100% pass).

## Phase 2 — Prioritized Backlog
### P0 (next up)
- **Admin dashboard** (`/admin`): password-protected login (default `Siyaram@2026#JBP`), listing table with view/approve/edit/delete, notification badge for `status=pending` new entries.
- **Email notifications** via Resend (`vickysondhiya075@gmail.com`) on new truck/load.
- **Public listings default to `status=approved`** once admin is live; add a "Verified" badge on approved cards.

### P1
- Change admin password screen; JWT session + logout.
- Search box on listings + pagination.
- SMS notifications to load posters when a truck applies (Twilio) — optional.
- SEO meta tags + share images.

### P2
- Truck driver "Applied to load" tracking (light CRM).
- Multi-admin users, activity log.
- PWA + Add-to-Home-Screen prompt.

## Test Credentials
_None yet. Will be created when admin auth ships in Phase 2 (`/app/memory/test_credentials.md`)._

## Deferred Notes for Main Agent
- When implementing admin auth, call `integration_playbook_expert_v2` before writing any auth code.
- Resend integration → also route via `integration_playbook_expert_v2`.
