# TANIOR — Architecture

## 1. Product overview

TANIOR is a long-term SaaS platform that **provides, manages and develops websites for customers**.
It is not a marketing site for a web agency. The public website is the entry point to a product:
a visitor becomes a customer, submits a website development request, follows its status, and
administrators manage every request in a separate panel.

The first release delivers the smallest complete product loop:

```
visitor → account → website request → review by TANIOR → status updates → customer sees progress
```

## 2. Main roles

| Role | Description | Capabilities in this version |
| --- | --- | --- |
| Visitor | Not authenticated | Read the public site, register, log in |
| Customer (`customer`) | A business owner with an account | Manage own profile and password, submit and track own website requests |
| Administrator (`admin`) | TANIOR staff | Admin login, dashboard metrics, customer list and detail, request list and detail, status updates, private internal notes |

Roles are stored in `users.role` and enforced by Laravel (middleware + policies). The frontend
only reflects permissions; it never decides them.

## 3. Core business entities

### User
`first_name`, `last_name`, `username` (unique, login name), `mobile` (unique, Iranian mobile),
`email` (optional), `password` (hashed), `role` (`admin` | `customer`).

### WebsiteRequest
`user_id` (owner), `business_name`, `business_activity`, `website_type`, `description` (optional),
`status`, `admin_notes` (private), timestamps.

- Website types: `corporate`, `ecommerce`, `real_estate`, `service`, `personal`, `other`.
- Statuses: `pending`, `reviewing`, `accepted`, `rejected`, `in_progress`, `completed`.
- A customer can have many requests. A request belongs to exactly one customer.
- `admin_notes` is hidden from every customer response (model `$hidden` + dedicated resource).

### Request vs Project vs Website
These are deliberately **three different things**:

- **WebsiteRequest** — what the customer asked for. Exists now.
- **Project** — an internal work plan created by TANIOR after a request is accepted. Not implemented.
- **Website** — a delivered, hosted product owned by the customer. Not implemented.

Submitting a request creates nothing else. A customer will eventually own several websites.

## 4. Frontend and backend responsibilities

| Concern | Owner |
| --- | --- |
| Authentication, sessions, CSRF, rate limiting | Laravel (Sanctum SPA cookie auth) |
| Authorization (roles, ownership) | Laravel middleware, policies, form requests |
| Validation (server, source of truth) | Laravel Form Requests |
| Business rules (status values, ownership, notes privacy) | Laravel |
| Storage | MySQL (XAMPP locally), accessed only by Laravel |
| Presentation, routing, form UX, client validation | Next.js (mirrors server rules with Zod) |
| Data access | One API service layer (`frontend/src/lib/api.ts`) with `credentials: "include"` and CSRF bootstrap |

Next.js never opens a database connection. Every screen with real data reads it from `/api/v1`.

### Backend structure used

```
app/
├── Enums/                 UserRole, WebsiteType, WebsiteRequestStatus (with Persian labels)
├── Http/
│   ├── Controllers/Api/V1/            Auth, Profile, Dashboard, WebsiteRequest
│   ├── Controllers/Api/V1/Admin/      Admin auth, dashboard, customers, requests
│   ├── Middleware/EnsureUserIsAdmin
│   ├── Requests/Api/V1/               Validation rules and Persian messages
│   └── Resources/                     User, WebsiteRequest, AdminWebsiteRequest, Customer
├── Models/                User, WebsiteRequest
├── Policies/              WebsiteRequestPolicy
└── Providers/             Rate limiters, strict models
routes/api.php             Versioned REST routes under /api/v1
database/                  Migrations, factories, seeders (AdminUserSeeder)
tests/Feature/             Customer, request and admin workflows
```

### Frontend structure used

```
src/app/
├── (public)/     /, /about, /services, /portfolio, /contact
├── (auth)/       /login, /register
├── (dashboard)/  /dashboard, /dashboard/requests, /dashboard/requests/new,
│                 /dashboard/requests/[id], /dashboard/profile
└── admin/        /admin/login, /admin, /admin/customers, /admin/customers/[id],
                  /admin/requests, /admin/requests/[id]
src/components/   ui primitives (shadcn), site, layout shells, shared states, providers
src/lib/          api client, types, Zod schemas, formatting, static content
src/hooks/        data fetching and debounce helpers
```

## 5. Current development scope

Included: public website, registration/login/logout, customer dashboard, profile management,
request submission and tracking, admin panel with customer and request management, status changes,
private notes, search, filters and pagination.

Excluded on purpose: projects, websites, billing/payments, notifications, chat, documents,
multi-tenancy, analytics dashboards, SEO tools for customers.

## 6. Future architecture considerations

1. **Domains**: `Project` and `Website` become first-class models owned by customers; a request
   can be converted into a project by an explicit admin action, never automatically.
2. **Multi-tenancy**: customers eventually manage many websites. Plan a `websites` table with an
   ownership relation and per-website settings; keep a single database with strict ownership
   checks first, then evaluate schema-per-tenant only if isolation requirements demand it.
3. **API growth**: keep `/api/v1` stable and add breaking changes under `/api/v2`. Split resources
   (`Admin\...`) as the panel grows.
4. **Authentication**: the same users table can later support email verification, password reset,
   and optional OTP for mobile. Session cookies stay the default for the SPA; personal access
   tokens are already available through Sanctum for future mobile apps.
5. **Asynchronous work**: queue jobs for notifications, provisioning, backups and website builds.
6. **Auditability**: append-only activity log for status changes and admin actions, instead of
   today's single `admin_notes` text field.
7. **Files**: object storage for briefs, brand assets and delivered website archives.
8. **Observability**: request IDs, structured logs, health checks (`/up` exists today).

## 7. Proposed implementation sequence (and what was done)

| Phase | Content | Status |
| --- | --- | --- |
| A | Understanding and architecture | Done (this document) |
| B | Repository setup: independent `frontend/` and `backend/` | Done |
| C | Backend foundation: MySQL schema, Sanctum auth, roles, API, tests | Done |
| D | Public website: homepage sections, four public pages, RTL/SEO | Done |
| E | Customer features: register, login, dashboard, profile, requests | Done |
| F | Administration: login, dashboard, customers, requests, notes | Done |
| G | Integration: single API layer, cookie session, CSRF, error/empty/loading states | Done |
| H | Verification: backend test suite, frontend type check and build, browser run-through | Done |

## 8. Security model

- Session cookies (`HttpOnly`) via Sanctum; stateful domains restricted to the Next.js origin.
- CSRF: every mutating request needs `X-XSRF-TOKEN`, bootstrapped from `/sanctum/csrf-cookie`.
- Passwords hashed (`bcrypt`, 12 rounds); password change requires the current password.
- Rate limits: 5 login attempts per minute per username+IP, 10 registrations per minute per IP.
- Authorization: `auth:sanctum` + `admin` middleware for the panel; `WebsiteRequestPolicy` for
  ownership on customer endpoints.
- Customer resources never serialise `admin_notes`; only the admin resource does.
- CORS allows only the configured frontend origin, with credentials.
- Backend validation is authoritative; the frontend duplicates rules for fast feedback only.

## 9. Data model

```
users
├── id, first_name, last_name, username*, mobile*, email, password, role, remember_token, timestamps

website_requests
├── id, user_id → users.id (cascade delete), business_name, business_activity,
├── website_type, description, status (index, default pending), admin_notes, timestamps
└── index (user_id, created_at)
```

Additional framework tables: `sessions`, `cache`, `jobs`, `personal_access_tokens`,
`password_reset_tokens`.
