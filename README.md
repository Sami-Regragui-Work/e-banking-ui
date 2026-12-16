# 🏦 AlMadar Bank — Client Interface (e-banking-ui)

A Vue 3 single-page application for bank clients: register and sign in, see your accounts and balances, open current/savings accounts, deposit and withdraw, transfer money (by saved beneficiary or account id), manage beneficiaries, and edit your profile and password. It consumes the **E-Bank** Laravel API (Sanctum bearer tokens) — there is no backend code in this repository.

**Backend API repository:** [E-Bank](https://github.com/Sami-Regragui-Work/E-Bank) — start it first; this frontend does nothing useful without it.

---

## 📋 Table of Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [Technologies Used](#technologies-used)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [API Connection](#api-connection)
- [Pages / Routes](#pages--routes)
- [Verification](#verification)
- [Testing](#testing)
- [Current State & Known Limitations](#current-state--known-limitations)
- [Troubleshooting](#troubleshooting)
- [Author](#author)
- [License](#license)

---

## <div id="overview">🎯 Overview</div>

AlMadar Bank is the client interface for the E-Banking API. All banking data and every business rule (balances, daily/monthly limits, overdraft, guardian rules) live in the API; this app renders forms, holds the Sanctum token, and calls the API through a small service layer — the same SPA pattern as the author's auth frontend (Vue 3 + Vue Router + Pinia + Axios), with Vite as the build tool and hand-written responsive CSS (no CSS framework).

**Main objectives implemented:**

- Register and sign in against the E-Bank API; session persisted in `localStorage`, protected routes behind a guard, guest-only login/register pages.
- Dashboard with total balance, account cards (type, status, balance, RIB), and account opening (CURRENT / SAVINGS).
- Account detail with live balance, deposit/withdraw forms, and the unified operation history (signed amounts).
- Transfers from any of your accounts to a saved beneficiary or a receiver account id.
- Beneficiary management (add, edit, delete) and profile/settings (edit profile, change password, log out).

---

## <div id="key-features">🛠 Key Features</div>

**1. Authentication & Session**

- Register with username, first/last name, email, birthdate, and password + confirmation (client-side validation: valid email, password ≥ 8 characters, confirmation match); login with email/password.
- The Sanctum token and user are kept in a Pinia store mirrored to `localStorage`; a corrupted stored user is discarded instead of crashing startup.
- Route guards: `/dashboard`, `/accounts/:id`, `/transfers`, `/beneficiaries`, `/settings` require auth; `/login` and `/register` forward already-authenticated users to `/dashboard`.
- A `401` from any protected API call clears the session and returns to `/login`; login/register failures stay on the form with the API's message. Logout revokes the token server-side and always clears the local session.

**2. Dashboard & Accounts**

- Total balance across accounts, one card per account (type badge, status, balance, RIB) linking to its detail page.
- Open a CURRENT or SAVINGS account from the dashboard (minor accounts need a guardian and are not offered here — see Limitations).

**3. Account Detail, Deposit & Withdraw**

- Live balance from `GET /accounts/{id}/balance`, deposit and withdrawal forms with positive-amount validation, success/error feedback, and automatic refresh after each operation.
- Unified history table from `GET /accounts/{id}/history`: deposits, withdrawals, and incoming/outgoing transfers, newest first, credits green and debits red.

**4. Transfers & Beneficiaries**

- Transfer form: choose the source account, then a saved beneficiary **or** a receiver account id (same-account transfers are rejected client-side too), plus the amount. Balance/limit rejections from the API are shown verbatim.
- Beneficiaries page: add, edit, and delete saved beneficiaries (name, RIB, optional bank), with a delete confirmation.

**5. Profile & Settings**

- Edit first/last name and birthdate (`PATCH /profile`), change password with current-password verification and explicit validation messages.

**6. UI / UX**

- Responsive layout (cards grid collapses, forms stack, tables scroll horizontally on small screens), loading states on every form and page, and one shared error helper turning API `422`/domain/network errors into readable messages.

---

## <div id="technologies-used">💻 Technologies Used</div>

Exact versions as declared in `package.json`:

- **Vue** `^3.5.13` — UI framework (Composition API, `<script setup>`)
- **Vue Router** `^4.5.0` — history-mode routing + auth guards
- **Pinia** `^2.1.4` — auth store
- **Axios** `^1.14.0` — HTTP client (Bearer-token + 401 interceptors)
- **Vite** `^6.0.7` with **@vitejs/plugin-vue** `^5.2.1` — dev server and production build
- **Hand-written CSS** (`src/styles.css`) — responsive layout, no CSS framework or CDN dependency

---

## <div id="project-structure">📁 Project Structure</div>

```
📦 e-banking-ui
├── index.html                  # HTML shell (Vite entry)
├── vite.config.js              # Vue plugin, dev port 5173
├── package.json                # dev / build / preview scripts
├── .env.example                # VITE_API_BASE_URL template (copy to .env)
└── src/
    ├── main.js                 # App bootstrap: Pinia + router + mount
    ├── App.vue                 # Shell: top bar, nav, logout, <router-view />
    ├── styles.css              # All styling (responsive)
    ├── router/index.js         # Routes + auth/guest guards
    ├── store/auth.js           # Pinia auth store (token + user, localStorage)
    ├── services/
    │   ├── api.js              # Axios instance, Bearer + 401 interceptors
    │   ├── bank.js             # One function per E-Bank endpoint used
    │   └── errors.js           # Shared API/network error messages
    ├── utils/format.js         # Money and date formatting
    └── views/
        ├── LoginView.vue
        ├── RegisterView.vue
        ├── DashboardView.vue   # Balances, account cards, open account
        ├── AccountView.vue     # Balance, deposit/withdraw, history
        ├── TransfersView.vue
        ├── BeneficiariesView.vue
        ├── SettingsView.vue    # Profile edit + password change
        └── NotFoundView.vue
```

---

## <div id="getting-started">🚀 Getting Started</div>

Follow these steps in order; they are everything needed to run the project from this README alone.

### Prerequisites

- **Node.js + npm** — no version is pinned in `package.json`; use a current Node.js LTS (18 or newer; Vite 6 needs Node 18+ / 20+). Check with `node -v` and `npm -v`.
- **The E-Bank API running** — clone [E-Bank](https://github.com/Sami-Regragui-Work/E-Bank), follow its README (Composer install, `.env`, `key:generate`, `migrate --seed`), and start it so the API answers at `http://localhost:8000/api`. Its CORS configuration already allows this app's default origin `http://localhost:5173`.
- **Git**, to clone both repositories.

### Startup order (important)

1. **Backend first** — `php artisan serve` in E-Bank (API on `http://localhost:8000/api`).
2. **Frontend second** — the steps below (app on `http://localhost:5173`).

### 1. Clone

```bash
git clone https://github.com/Sami-Regragui-Work/e-banking-ui.git
cd e-banking-ui
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure the API URL

```bash
cp .env.example .env
```

`.env` contents (placeholder — point it at your own API):

```env
VITE_API_BASE_URL=http://localhost:8000/api
```

Notes:

- The variable **must** keep the `VITE_` prefix, otherwise Vite will not expose it to the browser code. No trailing slash.
- If the variable is missing, the code falls back to `http://localhost:8000/api` (in `src/services/api.js`).
- Vite reads env files at startup and bakes values into the bundle: **restart the dev server (or rebuild) after changing `.env`**.
- This value is a public URL, not a secret. Never put credentials in a frontend `.env`.

### 4. Run in development (hot reload)

```bash
npm run dev
```

Open **http://localhost:5173**. Register a user, open a CURRENT account from the dashboard, deposit into it from its detail page.

### 5. Build for production

```bash
npm run build
```

Outputs a static bundle to `dist/`. Set `VITE_API_BASE_URL` to the production API address **before** building, and add the deployed origin to the API's `FRONTEND_URL` (CORS).

### 6. Preview the production build

```bash
npm run preview
```

Serves `dist/` locally (default `http://localhost:4173`). For a real deployment, any static host works, but it must fall back to `index.html` for unknown paths (history-mode routing), otherwise refreshing on `/dashboard` returns a server 404.

### Available scripts (from `package.json`)

| Command | What it does |
| --- | --- |
| `npm run dev` | Vite dev server with hot reload (port 5173) |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Preview the production build |

---

## <div id="api-connection">🔌 API Connection</div>

- **Base URL:** `import.meta.env.VITE_API_BASE_URL`, default `http://localhost:8000/api`.
- **Auth:** `POST /auth/register` and `POST /auth/login` return `{ data: { user, token, token_type, expires_in } }`; the token is sent as `Authorization: Bearer <token>` on every later request. `POST /auth/logout` revokes it.
- **Endpoints used:** profile (`GET/PATCH /profile`, `PUT /profile/password`), accounts (`GET/POST /accounts`, `GET /accounts/{id}`, `/balance`, `/history`, `POST /deposits`, `/withdrawals`, `/transfers`), beneficiaries (`GET/POST /beneficiaries`, `PUT/DELETE /beneficiaries/{id}`). See the E-Bank repo's `docs/openapi.yaml` / Postman collection for the full contract.
- **Errors:** domain errors arrive as `{ message, error_code }`, validation as `422 { message, errors }`; both are shown to the user through `src/services/errors.js`. Money fields are decimal strings from the API and are formatted for display only.

---

## <div id="pages--routes">🧭 Pages / Routes</div>

| Route | View | Access | Description |
| --- | --- | --- | --- |
| `/` | — | — | Redirects to `/dashboard` |
| `/login` | `LoginView.vue` | Guest only | Email/password sign-in |
| `/register` | `RegisterView.vue` | Guest only | Registration with validation |
| `/dashboard` | `DashboardView.vue` | Authenticated | Total balance, account cards, open account |
| `/accounts/:id` | `AccountView.vue` | Authenticated | Balance, deposit/withdraw, history |
| `/transfers` | `TransfersView.vue` | Authenticated | Transfer by beneficiary or account id |
| `/beneficiaries` | `BeneficiariesView.vue` | Authenticated | Beneficiary CRUD |
| `/settings` | `SettingsView.vue` | Authenticated | Profile edit, password change |
| `/:pathMatch(.*)*` | `NotFoundView.vue` | Public | 404 page |

---

## <div id="verification">✅ Verification</div>

With the E-Bank API on `http://localhost:8000` and `npm run dev` up:

1. Open `http://localhost:5173` — you are redirected to `/login`. Register a new user; you land on the dashboard.
2. Open a CURRENT account, then a SAVINGS account; both cards appear and the total balance shows `0.00`.
3. Open the CURRENT account, deposit `1000`, withdraw `200` — balance `800.00`, history shows both operations with signed amounts.
4. On Beneficiaries, add one with the SAVINGS account's RIB; on Transfers, send `300` from CURRENT to that beneficiary — balances become `500.00` / `300.00`.
5. Try transferring more than the balance plus overdraft — the API's rejection message appears and balances do not move.
6. In Settings, edit your name and change your password; log out and back in with the new password.
7. While signed in, visiting `/login` forwards to `/dashboard`; after logout, visiting `/dashboard` redirects to `/login`.
8. Run `npm run build` — it completes and produces `dist/`.

---

## <div id="testing">🧪 Testing</div>

There is **no automated test setup** in this repository yet: no test script in `package.json` and no unit/e2e tests. Verification is manual (above) plus the production build. The API contract this UI depends on is covered by the E-Bank repo's feature tests.

---

## <div id="current-state--known-limitations">⚠️ Current State & Known Limitations</div>

- **Minor accounts are not opened from this UI** (they need a guardian and the minor user); use the API directly for those. Co-owner management, closure consent, and admin block/unblock/close are API-only as well.
- **Transfers to beneficiaries** resolve by RIB to a local E-Bank account; a beneficiary whose RIB is not a local account is rejected by the API with `404` (no external-bank transfers).
- **No pagination** in the UI because the API lists are not paginated.
- **Token storage** is `localStorage` (same pattern as the author's auth SPA); it is not an httpOnly cookie session.
- **No automated tests** (see Testing).

---

## <div id="troubleshooting">🛠 Troubleshooting</div>

- **"Cannot reach the bank server"** — the E-Bank API is not running or `VITE_API_BASE_URL` is wrong. Start the API, check `.env`, restart `npm run dev`.
- **CORS errors in the console** — add this app's origin to `FRONTEND_URL` in the API's `.env` (the default `http://localhost:5173` is already allowed) and run `php artisan config:clear` there.
- **Port 5173 already in use** — Vite picks the next free port and prints it; that new origin must also be allowed by the API's CORS, or free the port.
- **Changed `.env` but nothing changed** — restart the dev server; for production, rebuild.
- **Refreshing on `/dashboard` 404s in production** — configure the static host's SPA fallback to `index.html`.
- **Stuck redirected to `/login`** — the stored token was revoked/expired; sign in again, or clear the `token`/`user` keys in `localStorage`.

---

## <div id="author">👤 Author</div>

Sami Regragui

---

## <div id="license">📄 License</div>

Educational and open for internal/professional/commercial adaptation with this README attached.

---

**Tech stack:** Vue 3 | Vue Router 4 | Pinia | Axios | Vite 6 — consuming the Laravel Sanctum API in [E-Bank](https://github.com/Sami-Regragui-Work/E-Bank)
**Goal:** A responsive client interface for everyday banking: accounts, balances, history, transfers, beneficiaries, and profile settings.
