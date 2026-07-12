# SIYARAM TRANSPORT — Product Requirements Document

## Original Problem Statement
Build a transport/trucking website for **SIYARAM TRANSPORT** (Katangi Bypass, Jabalpur) — driver-facing, mobile-first, Hindi + English, orange/blue theme.

## Architecture
- **Backend**: FastAPI (`/app/backend/server.py`) + MongoDB (motor). All routes under `/api`. UUID-based IDs, ISO datetime strings. JWT (HS256, 24h) for admin auth via `Authorization: Bearer <token>`.
- **Frontend**: React + React Router + Tailwind + Shadcn UI + Sonner. Barlow Condensed (headings) + Hind (body). Axios interceptor attaches admin JWT from `localStorage.st_admin_token`.
- **Env**: `REACT_APP_BACKEND_URL` (frontend); `MONGO_URL`, `DB_NAME`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` (backend).

## User Personas
- **Truck Owner / Driver** — mobile-first driver, wants big tap targets and WhatsApp/call to shippers; earns loyalty gift after 6 trips.
- **Load Provider (Shipper)** — posts a load, needs quick estimates and phone/WA responses.
- **Admin (Owner)** — moderates listings, tracks driver trips, gives dress gifts.

## Phase 1 — Delivered
Homepage · Truck registration · Load posting · WhatsApp-pre-filled confirmation (`wa.me/918959871787`) · Public listings with filters + click-to-call + WhatsApp · Contact page.

## Phase 2 — Delivered
- **Freight rate calculator** — `/rate-calculator` + `GET /api/rate-estimate?distance_km=&weight_tonnes=` (tiered rate formula).
- **Testimonials section** — Homepage (4 static cards + aggregate rating).
- **Photo gallery** — Homepage (6 truck/logistics photos, hover zoom).
- **Branches section** — Homepage, powered by `GET /api/branches` (Head Office Jabalpur auto-seeded). Structure supports more branches via `POST /api/admin/branches`.
- **Driver Loyalty Program** — Every registered driver (by mobile) auto-tracked; admin marks trips via `POST /api/admin/trips/complete`; at 6 trips driver appears in "Gift Eligible" list; `POST /api/admin/drivers/{mobile}/reset` resets counter and records gifts_given.
- **Breakdown / roadside assistance** — Widget with 4 top-level-tab openers (Google Maps mechanic + truck repair, Zomato & Swiggy with driver's location) on Confirmation page and toggleable on every truck listing card.
- **Admin dashboard** (`/admin/login`, `/admin`) — JWT auth, notification badge for pending listings, tabs for Trucks / Loads / Loyalty / Gifts, approve/reject/edit/delete/mark-trip actions, change-password dialog, logout.

## Testing
- Iteration 1: Phase 1 backend + frontend — 100% pass.
- Iteration 2: WhatsApp iframe-block fix — verified via monkey-patched window.open.
- Iteration 3: Phase 2 — 19/19 backend pytest + 100% frontend flows, including admin CRUD, loyalty 6-trip → gift-eligible → reset, change-password revert, external tab open behavior. Bug fixed: MongoDB $setOnInsert/$set path conflict in `create_truck`.

## Test Credentials
See `/app/memory/test_credentials.md`. Admin: `admin@siyaram.local / Siyaram@2026#JBP`.

## Phase 3 — Prioritized Backlog
### P0
- **Email notifications via Resend** to `vickysondhiya075@gmail.com` on new truck/load registration (playbook already selected in Phase-1 planning).
- Public listings filter to `status=approved` once admin ecosystem is used at scale; add a "Verified" badge on approved cards.
- Add branch **management UI** inside admin dashboard (`POST /api/admin/branches` exists, needs form).

### P1
- SMS via Twilio when a load matches truck's route.
- SEO meta + share images per listing.
- Public search bar + pagination on listings.
- "Featured Truck of the Day" paid boost (small revenue lever).

### P2
- Multi-admin users + activity log.
- PWA + Add-to-Home-Screen prompt for drivers.
- Trip acceptance tracking (light CRM).
