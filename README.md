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
- Login with username and password, logout. Financial panel with invoices and Jalali dates.
- Dashboard: welcome, profile summary, request status counts, project and website counts, recent requests.
- Website request form: website title, business name, activity, address, website type, description,
  and up to 5 contact numbers (title, phone, order). Contacts are stored in a relational table.
- Request list, request detail with status timeline and contacts. Customer can edit or cancel a
  request while its status allows it (pending_review, under_review, reviewed).
- Projects list and websites (store) list for the logged-in customer only.
- Profile editing, password change, logout.
- Customers only ever see their own records (requests, projects, stores, invoices).

**Administration**
- Admin/staff login and dashboard (customers, requests, projects, websites, per-status counts).
- Customer list/search, customer detail with account management and invoices.
- Request management: list with search, type/status filter and submission date filter (Jalali
  datepicker), detail page where the administrator can edit website information, add/edit/remove
  contacts (max 5), change status, approve/reject, add private internal notes, and view the audit
  history of all changes.
- Project foundation: list, create from an approved request, edit status, dates and assigned staff.
- Store (customer website) foundation: list, create for a customer/project, edit, activate or
  deactivate, primary domain registration and validation against registered domains.
- Permission-based access: admin, customer, and future staff roles (manager, support_staff,
  developer) mapped to gates in `UserRole::abilities()`.
- All permissions enforced by Laravel (middleware, gates, policies, validation).
- Module management on each Store: view installed/available modules, version and migration
  status, assign GoldShop, activate, deactivate, reactivate and detach without deleting data.

**GoldShop module (first business module)**
- Trusted module under `backend/app/Modules/GoldShop` with `module.json`, central migrations,
  models, services, requests, resources, policy and controllers.
- Installed once in the central database with `php artisan modules:install gold-shop`; assigning
  it to Store A or Store B reuses the same tables and isolates data by `store_id`.
- Per-Store categories (parent/child), products (weight DECIMAL, purity 750/916/999, workmanship
  percentage/per-gram/fixed), validated image uploads and GoldShop settings with safe defaults.
- Customer menu "فروشگاه طلا" appears only for Stores with an active GoldShop assignment.
  Pages cover overview, categories, products, product create/edit, images and settings.
- Tenant isolation enforced by route Store scoping, module-active middleware, policy and
  validation. Deactivation/detachment never deletes GoldShop data.

**Not implemented on purpose** (future phases): orders, payments, accounting, inventory
movements, live gold pricing, tickets, notifications, DNS automation, SSL provisioning. A request
never creates a project, store or module assignment, and a Store creation never auto-assigns
modules. A future website-category system can reuse the `website_categories` identifiers in the
GoldShop manifest; no category table exists yet.

See [docs/database.md](docs/database.md) for the schema and [docs/api.md](docs/api.md) for the API.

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
php artisan modules:install gold-shop   # one-time module install in the central database
php artisan storage:link                # public URL for uploaded GoldShop images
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
GoldShop tests cover one-time installation and migration history, idempotent assignment and
settings preservation, activation/deactivation, cross-store isolation, business validation,
image handling and staff permissions. It runs on in-memory SQLite, so it never touches the
MySQL data. Frontend checks: `cd frontend && npx tsc --noEmit && npm run build`.

## API overview (`/api/v1`)

| Method | Endpoint | Access |
| --- | --- | --- |
| POST | `/auth/register`, `/auth/login` | public |
| POST | `/auth/logout` | customer |
| GET | `/auth/user`, `/profile`, `/dashboard` | customer |
| PUT | `/profile`, `/profile/password` | customer |
| GET/POST | `/website-requests` | customer |
| GET/PATCH | `/website-requests/{id}` | owner only, while editable |
| POST | `/website-requests/{id}/cancel` | owner only, while cancellable |
| GET | `/projects`, `/projects/{id}` | owner only |
| GET | `/stores`, `/stores/{id}` | owner only |
| GET | `/invoices` | owner only |
| POST | `/admin/auth/login` | public |
| GET | `/admin/auth/user`, `/admin/dashboard` | admin/staff |
| GET | `/admin/customers`, `/admin/customers/{id}` | manage-customers |
| GET | `/admin/website-requests`, `/admin/website-requests/{id}` | manage-requests |
| PATCH | `/admin/website-requests/{id}` | manage-requests |
| PATCH | `/admin/website-requests/{id}/status` | manage-requests |
| POST | `/admin/website-requests/{id}/notes` | manage-requests |
| GET/POST | `/admin/projects`, `/admin/projects/{id}` | manage-projects |
| GET/POST | `/admin/stores`, `/admin/stores/{id}` | manage-stores |
| GET/POST | `/admin/stores/{id}/modules` | manage-stores (assign installed module) |
| PATCH/DELETE | `/admin/stores/{id}/modules/{slug}` | manage-stores (activate/deactivate/detach) |
| GET/POST | `/stores/{store}/gold-shop/categories` | owner + active GoldShop |
| PATCH/DELETE | `/stores/{store}/gold-shop/categories/{id}` | owner + active GoldShop |
| GET/POST | `/stores/{store}/gold-shop/products` | owner + active GoldShop |
| GET/PATCH/DELETE | `/stores/{store}/gold-shop/products/{id}` | owner + active GoldShop |
| POST/PATCH/DELETE | `/stores/{store}/gold-shop/products/{id}/images` | owner + active GoldShop |
| GET/PATCH | `/stores/{store}/gold-shop/settings` | owner + active GoldShop |

Full details: [docs/architecture.md](docs/architecture.md), [docs/database.md](docs/database.md)
and [docs/api.md](docs/api.md).

## Project structure

```
tanior/
├── backend/            Laravel API (app, database, routes, tests)
├── frontend/           Next.js application (public site, customer, admin)
├── docs/
│   ├── architecture.md Product and technical architecture
│   ├── database.md     Schema, relationships and data rules
│   ├── api.md          API endpoints, payloads and authorization gates
│   ├── LOCAL_SETUP.md  XAMPP MySQL local setup and troubleshooting
│   ├── setup.md        Installation and run instructions
│   └── screenshots/    Screenshots of the running application
├── README.md
└── .gitignore
```
