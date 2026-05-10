# ServiceHub

ServiceHub is a production-style, full-stack service booking marketplace with a concierge-grade React experience and an Express/MongoDB API. Customers browse curated listings, authenticate with OTP-protected onboarding, orchestrate itineraries, while vendors fulfil jobs from an analytics cockpit.

## Stack highlights

### Frontend (`frontend/`)

- React 19 + Vite 8 + ES modules
- Tailwind CSS (`@tailwindcss/vite` pipeline)
- React Router 7-compatible component APIs
- Context-based auth/theme + Axios client with interceptors
- Framer Motion, React Hook Form, React Hot Toast

### Backend (`backend/`)

- Express 4 REST API with MVC folders, JWT auth, and explicit controller validation
- MongoDB Atlas-ready connection string
- Nodemailer + Ethereal default for email previews during development
- Bcrypt hashing for passwords + OTP payloads
- `scripts/seed.js` wipes core collections before inserting demo artefacts

---

## Repository layout

```
servicehub/
├── backend/
│   ├── scripts/seed.js
│   ├── src/config|controllers|middleware|models|routes|utils
│   └── .env.example
└── frontend/
    ├── src/{components,pages,contexts,layouts,lib,constants}
    └── .env.example
```

---

## Prerequisites

- Node.js 18+ & npm 10+
- A MongoDB Atlas cluster (recommended) or compatible Mongo URI
- (Optional but recommended) An SMTP inbox for OTP delivery in production demos

---

## Backend setup

```bash
cd backend
cp .env.example .env   # populate secrets + Mongo URI + SMTP
npm install
npm run seed           # optional but recommended for demos
npm run dev            # nodemon on http://localhost:5000
```

Key environment knobs live in `.env`:

| Variable           | Purpose                              |
|--------------------|--------------------------------------|
| `MONGODB_URI`      | Mongo connection string             |
| `JWT_SECRET`       | Signing secret                       |
| `CLIENT_ORIGIN`    | Frontend origin for CORS            |
| `SMTP_*`, `MAIL_FROM` | Nodemailer transport details     |

Healthy boot logs `MongoDB connected.` and listens on `PORT` (defaults to `5000`).

REST surface (all prefixed with `/api`):

| Area        | Highlights                                   |
|-------------|-----------------------------------------------|
| `/auth`     | Customer register → OTP verify, vendor signup, JWT login |
| `/services` | Public catalogue filters + vendor CRUD guards |
| `/bookings` | Customer booking orchestration (`/me`, `POST`) |
| `/vendor`   | Partner analytics & booking workflows         |
| `/profile`  | Authenticated dossier PATCH                   |

Interactive probe: `GET http://localhost:5000/health`.

---

## Frontend setup

```bash
cd frontend
cp .env.example .env.local   # optional (defaults to proxied `/api` in dev)
npm install
npm run dev                   # defaults to http://localhost:5173
```

During `npm run dev`, Vite proxies `/api/**` to `http://localhost:5000`, so Axios can stay on `/api`.

For staging/production bundles, configure `VITE_API_URL=https://your-api-domain.com/api` before `npm run build`.

---

## Seeded personas & passwords

`npm --prefix backend run seed` prints:

| Persona                             | Password      |
|-------------------------------------|---------------|
| `customer@servicehub.demo`          | `Password123!` |
| `vendor.clean@servicehub.demo`       | `Password123!` |
| `vendor.tech@servicehub.demo`        | `Password123!` |
| `vendor.multi@servicehub.demo`       | `Password123!` |

The seeded customer bypasses OTP in the dataset (flag `isEmailVerified: true`). Fresh registrations still flow through OTP + Nodemailer.

---

## Deployment blueprint

### MongoDB Atlas

1. Build a Shared/Free-tier cluster (`M10+` recommended for bursts).
2. Create database user credentials + whitelist `0.0.0.0/0` (or narrower ranges) for ephemeral hosting.
3. Copy the SRV string into `MONGODB_URI`.

### Backend

Deploy to Railway, Render, Fly.io, Cyclic, or any Node‑friendly PaaS:

1. Root command: `npm install --prefix backend && npm run start --prefix backend`.
2. Provide production env vars (`NODE_ENV`, `JWT_SECRET`, `SMTP_*`, `CLIENT_ORIGIN` pointing at the hosted SPA domain).
3. Ensure outbound SMTP ports are open for OTP throughput.

### Frontend

Static hosting via Vercel/Netlify/Cloudflare Pages:

```bash
cd frontend
VITE_API_URL="https://api.yourdomain.com/api" npm run build
```

Upload `frontend/dist/` and map SPA fallbacks (`/* → /index.html`).

### Post-deploy QA checklist

- Verify CORS handshake (`CLIENT_ORIGIN` mirrors HTTPS domain + no trailing mismatch).
- Send a live OTP signup to confirm SMTP deliverability beyond Ethereal previews.
- Hit `/health` plus a sample booking flow logged in as seeded personas.

---

## Developer niceties

- **OTP debugging:** Development SMTP falls back to Ethereal; OTP values also print to stdout for rapid iteration (`[OTP dev]` markers).
- **Security posture:** OTP documents auto-expire (Mongo TTL via `expiresAt`), JWT-only protected routes, vendor ownership checks around services/bookings.
- **UI affordances:** glassmorphism nav, concierge language, dashboards with analytics capsules, skeleton shimmer loaders, resilient empty/error states.

---

## Scripts recap

| Command                            | Purpose                        |
|-----------------------------------|--------------------------------|
| `npm run dev --prefix backend`    | Nodemon API                    |
| `npm run seed --prefix backend`   | Hydrate deterministic demo rows |
| `npm run dev --prefix frontend`   | SPA with Vite proxy            |
| `npm run build --prefix frontend` | Production bundle artifacts    |

Happy shipping ✨ Questions or extensions (payments, realtime sockets, SLA timers) ship quickly on this foundation.
