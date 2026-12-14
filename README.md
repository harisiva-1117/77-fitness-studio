# HARISIVA77 GYM — Full-Stack Fitness Website

Premium React + Vite frontend (14 features, GSAP/Lenis/custom CSS preserved) with a Python FastAPI backend and Supabase PostgreSQL, plus a private admin dashboard at `/admin`.

```
77-fitness-studio/
├─ src/                 React app (public site + src/admin dashboard)
├─ public/              static assets, favicon, robots.txt, sitemap.xml
├─ supabase/            SQL migrations (also mirrored in backend/supabase)
├─ backend/             FastAPI API (see backend/README.md)
└─ vercel.json          SPA rewrites + security headers
```

## Frontend

```bash
npm install
npm run dev
```

Create `.env` from `.env.example`:

```env
VITE_API_BASE_URL=http://localhost:8000/api
VITE_SUPABASE_URL=            # same project as the backend
VITE_SUPABASE_ANON_KEY=       # anon key only — never the service-role key
```

- `VITE_API_BASE_URL` — public FastAPI base URL (must include `/api`).
- `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` — only used by `/admin` login (GoTrue password grant). Without them the login page shows a configuration warning.

### Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Vite dev server |
| `npm run build` | production build to `dist/` |
| `npm run lint` | ESLint (`--max-warnings 0`) |
| `npm run preview` | preview the production build |

## Backend

Full setup, env vars, migrations, endpoints and tests: [`backend/README.md`](backend/README.md).

```bash
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --reload --port 8000
```

## Admin dashboard (`/admin`)

- Login with a Supabase Auth email/password. Access is granted only when the account has `role = 'admin'` (auth metadata or `profiles.role`).
- Pages: overview, contact messages, membership enquiries, membership plan CRUD, programs, trainers, testimonials, settings.
- The frontend route gate is UX only. The real authorization boundary is `require_admin` in FastAPI, which verifies the Supabase JWT on every `/api/admin/*` request.
- The access token is kept in `sessionStorage` (cleared when the tab closes). No sensitive data is stored in `localStorage`.
- `/admin` is `noindex, nofollow` (meta tag + `X-Robots-Tag` header) and disallowed in `robots.txt`.

## Dynamic content & fallbacks

| Section | API | Fallback when API/DB is unavailable |
| --- | --- | --- |
| Membership plans | `GET /api/memberships` | configured plans in `src/data/membershipContent.js` |
| Programs | `GET /api/programs` | configured programs |
| Trainers | `GET /api/trainers` | section shows "profiles unavailable / not yet published" |
| Testimonials | `GET /api/testimonials` | illustrative placeholder quotes, labelled |
| Contact form | `POST /api/contact` | **no** fake success — shows a real error and retry option |
| Plan enquiry | `POST /api/membership-enquiries` | **no** fake success — shows a real error |

## Brand / pricing

- Brand config: `src/data/siteConfig.js` (HARISIVA77 GYM, tagline, contact details marked as placeholders).
- INR only, formatted via `src/utils/currency.js` (`Intl.NumberFormat('en-IN', { currency: 'INR' })`, no decimals).
- Prices are stored in the DB as numeric `price_inr` values — never formatted strings. The server resolves the price when an enquiry is created.
- Seeded pricing is **provisional**: Foundation ₹1,499 / Performance ₹2,499 / Elite ₹3,999 per month. Confirm real rates in the admin dashboard before launch.

## Deployment

### 1. Supabase (database + auth)

1. Create a project.
2. Run the migrations in `supabase/migrations/` in order (`0001`, `0002`, `0003`) in the SQL editor.
3. Create the admin user under **Authentication → Users**, then set `role = 'admin'` in `public.profiles` (or in the user's app metadata).
4. Copy the project URL, anon key (frontend) and service-role key (backend only).

### 2. Render (FastAPI)

- **Root directory:** `backend`
- **Build command:** `pip install -r requirements.txt`
- **Start command:** `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
- **Environment:**
  ```env
  SUPABASE_URL=...
  SUPABASE_SERVICE_ROLE_KEY=...
  SUPABASE_ANON_KEY=...
  FRONTEND_ORIGIN=https://your-frontend-domain
  ENVIRONMENT=production
  RATE_LIMIT_PER_MINUTE=20
  ```
- Set `FRONTEND_ORIGIN` to the exact deployed frontend origin (no trailing slash). CORS is restricted to that origin.

### 3. Vercel (frontend)

- Import the repo, root directory = project root.
- Framework preset: Vite. Build `npm run build`, output `dist` (already in `vercel.json`).
- Environment: `VITE_API_BASE_URL=https://your-api.onrender.com/api`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`.
- `vercel.json` rewrites all routes to `index.html` so `/admin/*` deep links work.

### 4. Post-deploy checklist

- [ ] `GET https://api.../api/health` returns ok.
- [ ] Contact form creates a row in `contact_messages`.
- [ ] Plan CTA creates a row in `membership_enquiries` with the server-resolved price.
- [ ] `/admin` login works for the admin account and is rejected (403) for a non-admin account.
- [ ] Replace placeholder phone/address (site config, footer, contact section, JSON-LD in `index.html`).
- [ ] Update `siteUrl` / canonical / OG URLs in `index.html` and `src/data/siteConfig.js` if the domain changes.

## Status (honest)

- Frontend rebrand + INR pricing: complete.
- Backend FastAPI + Supabase schema/routes/auth + admin API: implemented.
- Admin dashboard UI: implemented (needs a real Supabase project to sign in).
- Pytest suite (mocked Supabase, no network): **28 passed** locally.
- `npm run lint`, `npm run build`, `python -m compileall app`: passing locally.
- Real Supabase integration / end-to-end verification: **not executed** — no Supabase project or credentials were available. Do not treat this as production-verified until the checklist above has been run against the real project.
- Local Python is 3.11.9; the code targets 3.12+ but has not been executed on 3.12.
- Rate limiting is in-memory per process (single instance only).
