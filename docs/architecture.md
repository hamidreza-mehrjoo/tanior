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

## 10. Core platform update (requests, projects, stores, modules)

### Domain separation
- **WebsiteRequest** — the customer's request. Fields now include `site_title`,
  `business_name`, `business_activity`, `business_address`, contact numbers
  (`website_request_contacts`, max 5, server validated), a private `admin_notes` field,
  reviewer metadata (`reviewed_by`, `reviewed_at`) and an append-only audit history
  (`website_request_revisions`).
- **Project** — internal work plan created only by an administrator, optionally linked to one
  website request of the same customer. It has its own statuses: `pending`, `planning`,
  `designing`, `developing`, `testing`, `ready_for_delivery`, `completed`, `cancelled`.
- **Store** — an actual customer website owned by a customer, optionally linked to a project.
  A customer can own many projects and stores. Stores have `active` / `inactive` status.
- **Module / StoreModule** — database foundation for the future Module Registry. No request
  form field, no request table and no request endpoint references modules. Creating a store
  never assigns a module.

### Request statuses (centralized in `App\Enums\WebsiteRequestStatus`)
`pending_review` → `under_review` → `reviewed` → `approved` | `rejected`; customers can also
cancel (`cancelled`). Editing and cancelling by the customer are allowed only while the status
is `pending_review`, `under_review` or `reviewed`. Previous status values were mapped by a
reversible migration (`pending`→`pending_review`, `reviewing`→`under_review`,
`accepted`/`in_progress`/`completed`→`approved`).

### Audit history
Every important change appends a row to `website_request_revisions` with the actor, action and
a field diff (`{field: {from, to}}`) for customer edits, admin edits, status changes, notes and
account changes. The original customer-submitted values remain distinguishable in the history.

### Multi-tenant and domain foundation
Stores carry `customer_id`; tenant data is scoped by the owner id and single-record access is
checked by policies (`ProjectPolicy`, `StorePolicy`, `WebsiteRequestPolicy`). Store domains are
stored in `store_domains` with unique domain names; a store's `primary_domain` is validated
against that table. Subdomain and custom domain records share this table; DNS/SSL automation is
not included.

### Authorization / RBAC
Roles live in `users.role`. `UserRole::abilities()` is the single permission map
(`access-admin`, `manage-customers`, `manage-requests`, `manage-projects`, `manage-stores`,
`manage-settings`). The map is registered as Laravel gates in `AppServiceProvider`; the admin
middleware checks staff access and each admin route group checks its ability. Existing roles:
`admin`, `customer`; prepared roles: `manager`, `support_staff`, `developer`.

### Frontend additions
- Customer: request form with contacts repeater (max 5), request edit and cancel, project list
  (`/dashboard/projects`), website list (`/dashboard/websites`), updated dashboard statistics.
- Admin: request list with submission date filter (Jalali datepicker), request detail editor with
  contact management and audit history, projects (`/admin/projects`), websites
  (`/admin/stores`).

### Still future
Support tickets, payments, notifications, full website rendering engine and tenant content delivery.

## 11. GoldShop module (first real business module)

### Module architecture
Trusted modules live under `backend/app/Modules/{Name}` and are discovered only from
`module.json` files in that fixed folder. Uploaded or user-provided module code is never loaded.
A manifest declares the unique `id`, display name, semantic `version`, description, category,
compatible website categories, required permissions, dependencies, migrations path,
compatibility and the trusted `initializer` class. `ModuleRegistry` validates manifests.

GoldShop structure:

```
app/Modules/GoldShop/
├── module.json
├── Controllers/        categories, products, images, settings
├── Requests/           tenant-aware validation + Persian messages
├── Resources/          API response shapes
├── Models/             GoldCategory, GoldProduct, GoldProductImage, GoldShopSetting
├── Policies/           GoldShopPolicy (owner + active Store, or staff ability)
├── Services/           GoldShopStoreInitializer
└── Database/Migrations/  four central-table migrations
```

Core services:
- `ModuleRegistry`: discovers and validates trusted manifests.
- `ModuleInstaller`: runs module migrations through Laravel's migrator (`--path`) and records
  `modules.version`, `manifest`, `installed_at`, `migration_status`. Repeated installs are
  idempotent and preserve data.
- `StoreModuleManager`: assigns/activates/deactivates/detaches modules per Store inside
  transactions and calls the module initializer. Detach only removes the pivot row.

### Installation once, assignment many times
GoldShop tables are created once in the central database by
`php artisan modules:install gold-shop`. Assigning GoldShop to Store A or Store B only creates a
`store_modules` row and default settings for that Store. Both Stores use the same central
`gold_categories`, `gold_products`, `gold_product_images` and `gold_shop_settings` tables, with
`store_id` on every row. No separate database is created.

### Tenant isolation
- Customer routes are nested under `/stores/{store}/gold-shop/...` and protected by
  `module.active:gold-shop` and the `gold-shop.access` gate.
- The route Store is the only tenant context. Client-sent `store_id` is never accepted as proof
  of access. Record lookups verify `store_id` (and image `product_id`) and return 404 on mismatch.
- Parent categories, product categories and image/product relationships are validated to belong
  to the same Store. All business tables have foreign keys and Store-scoped indexes.
- A customer can only access an active Store that they own and that has an active GoldShop
  assignment. Staff access requires the `manage-gold-shop` ability.

### GoldShop MVP scope
Included: categories (parent/child), products (weight as DECIMAL(12,3), purity in thousandths,
workmanship percentage/per-gram/fixed), validated image upload to Laravel's public disk (no
central media system existed yet, so `media_id` stays nullable for future reuse), per-Store
settings, admin assignment UI and customer management pages.

Not included on purpose: orders, payments, accounting, inventory transactions, live gold
pricing, invoicing, customer accounts, gemstone management. There is no `website_categories`
table yet; the manifest carries compatible website category identifiers so a future category
system can reuse them without auto-assignment.

### GoldShop assignment and customer UI
- Admin: Store detail page lists installed/available modules with version, migration status,
  assignment state and controls to assign, activate, deactivate, reactivate and detach.
  Detachment asks for confirmation and states that data is preserved.
- Customer: the "فروشگاه طلا" menu appears only when at least one of the customer's active Stores
  has an active GoldShop assignment. `/dashboard/gold-shop` lists only such Stores.
  Per-Store pages (`/dashboard/gold-shop/{storeId}/...`) cover overview, categories, products,
  product create/edit, image management and settings. If the module is not active for the
  selected Store, the page shows an inactive message and the API rejects direct access.
