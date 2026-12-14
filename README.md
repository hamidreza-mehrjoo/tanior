# TANIOR

TANIOR is a platform for providing, managing and developing websites for businesses.
This repository contains the first working version: the public website, customer registration,
a customer dashboard with a website development request system, and an administration panel.

## Stack

| Part | Technology |
| --- | --- |
| `frontend/` | Next.js 15 (App Router), TypeScript, Tailwind CSS 4, shadcn/ui, React Hook Form, Zod |
| `backend/` | Laravel 13, PHP 8.5, MySQL (XAMPP, MariaDB 10.4), Laravel Sanctum (cookie-based SPA auth), REST API `/api/v1` |
| `docs/` | Architecture, setup and API notes |

The two applications are independent. The browser talks to the Laravel API only; Next.js never
connects to MySQL. All persistent data lives in the local MySQL database `tanior`.

## Implemented in this version

**Public website (Persian, RTL)**
- Homepage: header/navigation, brand, hero, introduction, services, website types, how it works,
  why TANIOR, featured portfolio, call to action, FAQ, contact, footer.
- Additional pages: About Us, Services, Portfolio, Contact Us. SEO metadata, sitemap, robots.

**Customer area**
- Registration (first name, last name, username, mobile, optional email, password).
- Login with username and password, logout.
- Dashboard: welcome, profile summary, total/pending/in-progress/completed counts, recent requests.
- Website development request form (business name, activity, website type, optional description).
- Request list, request detail with submission date and status timeline.
- Profile editing, password change, logout.
- Customers only ever see their own requests.

**Administration**
- Admin login and dashboard (customers, requests, per-status counts, recent registrations, recent requests).
- Customer list with search and pagination, customer detail with per-status statistics.
- Request list with search, status filter and pagination, request detail.
- Status update and private internal notes.
- All permissions enforced by Laravel (middleware, policies, validation).

**Not implemented on purpose** (future modules): Projects, Websites, billing, messaging,
multi-tenant subdomains. A request does not create a project or a website.

## Requirements

- PHP 8.3+ with `pdo_mysql`
- Composer 2
- Node.js 20+ and npm
- XAMPP with MySQL (MariaDB 10.3+) and phpMyAdmin

## Quick start

```bash
# 1. Start MySQL in the XAMPP Control Panel, then create the database
C:/xampp/mysql/bin/mysql.exe -u root -h 127.0.0.1 -e "CREATE DATABASE IF NOT EXISTS tanior CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# 2. Backend
cd backend
cp .env.example .env               # then set APP_KEY, DB_* and ADMIN_* values
php artisan key:generate
php artisan migrate --seed
php artisan serve --host=127.0.0.1 --port=8000

# 3. Frontend (second terminal)
cd frontend
cp .env.example .env.local          # or create it with the two variables below
npm install
npm run dev -- -p 3001
```

Open http://localhost:3001 for the website and http://localhost:3001/admin/login for the panel.

> This machine uses the XAMPP MySQL server on `127.0.0.1:3306`, database `tanior`, and a
> `.env` with a generated admin password. See [docs/LOCAL_SETUP.md](docs/LOCAL_SETUP.md).

## Environment variables

`backend/.env`

| Variable | Purpose |
| --- | --- |
| `APP_URL` | Laravel origin, e.g. `http://localhost:8000` |
| `FRONTEND_URL` | Next.js origin, used by CORS and Sanctum |
| `SANCTUM_STATEFUL_DOMAINS` | Origins that get session cookies, e.g. `localhost:3001` |
| `DB_CONNECTION`, `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD` | MySQL (XAMPP) |
| `SESSION_DOMAIN=localhost` | Shares the session cookie between both local ports |
| `ADMIN_USERNAME`, `ADMIN_PASSWORD` | Initial administrator created by the seeder |

`frontend/.env.local`

```
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
NEXT_PUBLIC_SITE_URL=http://localhost:3001
```

## Administrator account

The administrator is created by `database/seeders/AdminUserSeeder.php` from environment values:

```bash
cd backend
php artisan db:seed --class=AdminUserSeeder
```

Credentials for this machine are in `backend/.env` (`ADMIN_USERNAME`, `ADMIN_PASSWORD`).
Change `ADMIN_PASSWORD` in `.env` and run the seeder again to reset the password.

## Tests

```bash
cd backend
php artisan test
```

The suite covers registration, login, logout, request submission, ownership isolation,
admin access rules, status updates, notes privacy, dashboard statistics, search and filtering.
It runs on in-memory SQLite, so it never touches the MySQL data.

## API overview (`/api/v1`)

| Method | Endpoint | Access |
| --- | --- | --- |
| POST | `/auth/register`, `/auth/login` | public |
| POST | `/auth/logout` | customer |
| GET | `/auth/user`, `/profile`, `/dashboard` | customer |
| PUT | `/profile`, `/profile/password` | customer |
| GET/POST | `/website-requests` | customer |
| GET | `/website-requests/{id}` | owner only |
| POST | `/admin/auth/login` | public |
| GET | `/admin/auth/user`, `/admin/dashboard` | admin |
| GET | `/admin/customers`, `/admin/customers/{id}` | admin |
| GET | `/admin/website-requests`, `/admin/website-requests/{id}` | admin |
| PATCH | `/admin/website-requests/{id}/status` | admin |
| POST | `/admin/website-requests/{id}/notes` | admin |

Full details: [docs/architecture.md](docs/architecture.md).

## Project structure

```
tanior/
├── backend/            Laravel API (app, database, routes, tests)
├── frontend/           Next.js application (public site, customer, admin)
├── docs/
│   ├── architecture.md Product and technical architecture
│   ├── LOCAL_SETUP.md  XAMPP MySQL local setup and troubleshooting
│   ├── setup.md        Installation and run instructions
│   └── screenshots/    Screenshots of the running application
├── README.md
└── .gitignore
```
