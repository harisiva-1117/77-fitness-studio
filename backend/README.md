# HARISIVA77 GYM Backend (FastAPI + Supabase)

## Stack
- Python 3.12+ (code is compatible with 3.11; local verification was run on Python 3.11.9)
- FastAPI
- Pydantic / pydantic-settings
- Supabase PostgreSQL (via `supabase` Python SDK)
- Pytest

## Setup
```bash
cd backend
python -m venv .venv
# Windows PowerShell
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
```

## Environment variables (`backend/.env`)
```env
SUPABASE_URL=...
SUPABASE_SERVICE_ROLE_KEY=...
SUPABASE_ANON_KEY=...
SUPABASE_JWT_SECRET=...          # optional for this implementation (JWT verified via Supabase Auth get_user)
FRONTEND_ORIGIN=http://localhost:5173
ENVIRONMENT=development
RATE_LIMIT_PER_MINUTE=20
```

**Security:** never commit `.env`. Never expose `SUPABASE_SERVICE_ROLE_KEY` to the frontend.

## Supabase setup & migrations
1. Create a Supabase project.
2. In SQL Editor, run migrations in order:
   - `supabase/migrations/0001_initial_schema.sql`
   - `supabase/migrations/0002_rls_policies.sql`
   - `supabase/migrations/0003_seed_membership_plans.sql`
3. Confirm tables exist: `profiles`, `membership_plans`, `membership_enquiries`, `contact_messages`, `gym_programs`, `trainers`, `testimonials`, `gym_settings`.
4. Seeded membership plans are **provisional INR demo values** (₹1,499/₹2,499/₹3,999 per month). Confirm real rates before launch.

## Run API
```bash
cd backend
uvicorn app.main:app --reload --port 8000
```
- Health: `GET http://localhost:8000/api/health`
- Docs: `http://localhost:8000/docs`

## API endpoints (implemented)
Public:
- `GET /api/health`
- `POST /api/contact`
- `GET /api/memberships`
- `GET /api/memberships/{id}`
- `POST /api/membership-enquiries`
- `GET /api/programs`
- `GET /api/programs/{id}`
- `GET /api/trainers`
- `GET /api/trainers/{id}`
- `GET /api/testimonials`

Admin (Bearer JWT + admin role):
- `GET /api/admin/dashboard`
- `GET /api/admin/contacts`
- `GET /api/admin/contacts/{id}`
- `PATCH /api/admin/contacts/{id}`
- `GET /api/admin/enquiries`
- `PATCH /api/admin/enquiries/{id}`
- `GET /api/admin/memberships`
- `POST /api/admin/memberships`
- `PUT /api/admin/memberships/{id}`
- `DELETE /api/admin/memberships/{id}` (soft-deactivates plan)
- `GET|POST /api/admin/programs`, `PUT|DELETE /api/admin/programs/{id}`
- `GET|POST /api/admin/trainers`, `PUT|DELETE /api/admin/trainers/{id}`
- `GET|POST /api/admin/testimonials`, `PUT|DELETE /api/admin/testimonials/{id}`
- `GET /api/admin/settings`, `POST /api/admin/settings` (upsert by `setting_key`)

Content endpoints require the service-role key (server side only) because RLS blocks public writes. Public reads are limited to active/published rows.

## CORS
`FRONTEND_ORIGIN` is the only allowed origin. Set it to the deployed frontend origin (e.g. `https://harisiva77gym.vercel.app`) in production. Multiple origins can be supplied as a comma-separated list if needed.

## Auth / admin role
- Admin endpoints require `Authorization: Bearer <supabase-access-token>`.
- Token is validated via Supabase Auth (`get_user`).
- Admin role is accepted from JWT metadata (`app_metadata.role=admin` or `user_metadata.role=admin`) or from `public.profiles.role = 'admin'`.
- Create an admin by creating a Supabase Auth user, then setting role to `admin` in `profiles` (or auth metadata) via Supabase dashboard/SQL.

## Testing
Unit tests use mocked Supabase clients (no real DB/network):
```bash
cd backend
python -m pytest -q
```
Local result: **28 passed** (one `StarletteDeprecationWarning` from `httpx`). These tests do **not** prove the real Supabase integration works.

```bash
python -m compileall -q app   # syntax/import check
```

### Deployment (Render)
- Root directory: `backend`
- Build: `pip install -r requirements.txt`
- Start: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
- Health check path: `/api/health`
- Environment: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_ANON_KEY`, `FRONTEND_ORIGIN`, `ENVIRONMENT=production`, `RATE_LIMIT_PER_MINUTE`.
- Python runtime: 3.12+ recommended (local verification was on 3.11.9).
- Do not enable Uvicorn `--reload` in production. Only one worker unless the rate limiter is moved to a shared store.

### Real Supabase integration test procedure (manual)
1. Configure real `backend/.env`.
2. Run migrations.
3. Start API.
4. POST `/api/contact` and confirm row in `contact_messages`.
5. POST `/api/membership-enquiries` with a real plan ID/name and confirm row in `membership_enquiries`.
6. GET `/api/memberships` returns seeded provisional INR plans.
7. Call admin endpoint without token (401), with non-admin token (403), with admin token (200).

## Notes / limitations
- Rate limiting is in-memory per process (suitable for single-instance dev/small deploy; use shared store for multi-instance production).
- `DELETE /api/admin/memberships/{id}` performs soft-delete (`is_active=false`) to preserve enquiry FK history.
- No fabricated customer/testimonial records are seeded.
