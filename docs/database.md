# TANIOR — Database schema

The database is MySQL (`tanior` locally, in-memory SQLite for tests). All tables are
created by migrations in `backend/database/migrations`.

## Core relationship diagram

```
users (customers + administrators + staff)
 ├── website_requests (user_id)
 │    ├── website_request_contacts (website_request_id)   max 5, validated in Laravel
 │    ├── website_request_revisions (website_request_id)  append-only audit history
 │    └── projects (website_request_id, nullable)
 │         └── stores (project_id, nullable)
 ├── projects (user_id)
 ├── stores (customer_id)
 │    ├── store_domains (store_id)
 │    └── store_modules (store_id) ── modules
 └── invoices (user_id) ── invoice_items (invoice_id)
```

## Entities and rules

### users
`id`, `first_name`, `last_name`, `username` (unique), `mobile` (unique), `email` (nullable,
unique), `password`, `role` (`admin`, `customer`, `manager`, `support_staff`, `developer`),
`is_active`, timestamps.

Role permissions are centralized in `App\Enums\UserRole::abilities()` and exposed as Laravel
gates (`access-admin`, `manage-customers`, `manage-requests`, `manage-projects`,
`manage-stores`, `manage-settings`).

### website_requests
`id`, `user_id`, `type`, `site_title`, `business_name`, `business_activity`,
`business_address`, `website_type`, `description`, `status`, `admin_notes` (private),
`reviewed_by` (nullable FK users), `reviewed_at`, timestamps.

Status enum (`App\Enums\WebsiteRequestStatus`):
`pending_review`, `under_review`, `reviewed`, `approved`, `rejected`, `cancelled`.

- Customers can edit or cancel a request only in `pending_review`, `under_review`, `reviewed`.
- `admin_notes` is hidden from every customer response.
- A request never creates a project, a store, or a module assignment.

### website_request_contacts
`id`, `website_request_id` (cascade), `title`, `phone_number`, `sort_order`, timestamps.
The limit of 5 contacts is enforced by Laravel validation (`max:5`).

### website_request_revisions
`id`, `website_request_id` (cascade), `user_id` (nullable, actor), `action`
(`created`, `customer_updated`, `customer_cancelled`, `admin_updated`, `status_changed`,
`note_added`, `account_change`), `changes` (JSON diff `{field: {from, to}}`), timestamps.

### projects
`id`, `user_id` (customer FK), `website_request_id` (nullable FK), `title`, `description`,
`status`, `start_date`, `expected_delivery_date`, `completed_at`, `assigned_to` (nullable FK
users), timestamps.

Status enum: `pending`, `planning`, `designing`, `developing`, `testing`,
`ready_for_delivery`, `completed`, `cancelled`.

Projects are created only by an explicit administrator action (`POST /api/v1/admin/projects`).

### stores
`id`, `uuid` (unique, public identifier), `customer_id` (FK users), `project_id` (nullable FK),
`name`, `slug` (unique), `status` (`active` | `inactive`), `primary_domain` (nullable),
`configuration` (JSON, flexible settings only), timestamps, soft deletes.

The UUID is generated automatically and exposed in API responses. Internal panel routes
still use the numeric id with ownership/ability checks. Each website is rendered by the
platform Next.js app from `websites/<slug>/src/app/page.tsx`; public data comes from
`/api/v1/sites/{slug}`.

A customer can own multiple stores. A store can exist without a project.

### store_domains
`id`, `store_id` (cascade), `domain` (unique), `type` (`custom` by default), `is_primary`,
`verified_at`, timestamps. Domains are validated against this table before they are accepted
for a store. This is the foundation for Tanior subdomains and custom customer domains.

### modules and store_modules (future Module Registry foundation)
`modules`: `id`, `name`, `slug` (unique), `version`, `description`, `manifest` (JSON),
`is_active`, timestamps.
`store_modules`: `id`, `store_id`, `module_id`, `is_active` (default `false`), `assigned_at`,
timestamps, unique (`store_id`, `module_id`).

No request-stage tables or endpoints exist for modules, and no code assigns a module when a
store is created. Module assignment belongs to a later phase.

### Tenant isolation
- `website_requests`, `projects` use `user_id`; `stores` use `customer_id`.
- Customer endpoints always scope queries to the authenticated user (`forUser`, `forCustomer`)
  and policies (`WebsiteRequestPolicy`, `ProjectPolicy`, `StorePolicy`) verify ownership on
  single-record access. A `store_id` or record id from the frontend is never trusted alone.
- Store creation/update verifies that a linked project belongs to the same customer, and that
  a linked website request belongs to the same customer.
- Cache keys that contain tenant data must include the store id or customer id.

## GoldShop module (central tables, store-scoped data)

GoldShop is installed once into the central Tanior database. Its migrations live in
`backend/app/Modules/GoldShop/Database/Migrations` and run through
`php artisan modules:install gold-shop`. Laravel records them in the central `migrations` table,
so repeated installs do not recreate tables. The `modules` table has `installed_at` and
`migration_status` columns, and `manifest` stores the trusted module manifest.

Every business table has `store_id` and is always queried through the route Store:

- `gold_categories`: `store_id`, `parent_id` (self FK, same Store only), `name`, `slug`,
  `description`, `sort_order`, `is_active`, timestamps. Unique (`store_id`, `slug`).
- `gold_products`: `store_id`, `category_id` (nullable, same Store), `name`, `slug`,
  `description`, `product_code`, `weight` DECIMAL(12,3), `purity` integer in thousandths
  (750, 916, 999…), `workmanship_type` (`percentage`, `per_gram`, `fixed`),
  `workmanship_value` DECIMAL(14,3), `stone_description`, `is_active`, `sort_order`, soft
  deletes. Unique (`store_id`, `slug`) and (`store_id`, `product_code`) for active rows;
  a generated `deleted_key` lets a soft-deleted product's slug and product code be reused.
- `gold_product_images`: `store_id`, `product_id` (cascade), nullable `media_id` (reserved for
  a future central media table), `image_path`, `alt_text`, `sort_order`, `is_primary`. Files
  are stored on Laravel's `public` disk under `gold-shop/{store_id}/products/{product_id}`.
- `gold_shop_settings`: one row per Store (`store_id` unique), `shop_display_name`, `currency`
  (default `IRT`), `default_purity`, `show_product_weight`, `show_workmanship`,
  `show_product_code`, timestamps.

### Module assignment and default settings
- `store_modules` is the only assignment table. It is unique per (`store_id`, `module_id`).
- Assignment requires an installed module in `modules` and runs in a database transaction.
  Existing assignments are activated without creating duplicates.
- Each trusted module manifest names an initializer class implementing
  `App\Contracts\StoreModuleInitializer`. GoldShop's initializer creates default settings with
  `firstOrCreate`, so reassignment or reactivation never resets settings.
- Deactivation only flips `store_modules.is_active`. Detaching deletes the pivot row. Neither
  action deletes GoldShop products, categories, images or settings.
- Module migrations and assignment are never connected to WebsiteRequest or Project.
