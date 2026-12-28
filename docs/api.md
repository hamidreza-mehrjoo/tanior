# TANIOR — API overview (`/api/v1`)

Authentication uses Sanctum SPA cookie sessions plus CSRF (`/sanctum/csrf-cookie`,
`X-XSRF-TOKEN`). All validation, authorization and tenant checks happen in Laravel.

## Public

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/health` | Service health |
| GET | `/website-types`, `/request-types`, `/request-statuses`, `/project-statuses`, `/store-statuses` | Enum labels |
| POST | `/auth/register`, `/auth/login` | Customer authentication (rate limited) |
| POST | `/admin/auth/login` | Admin/staff authentication (rate limited) |
| GET | `/sites/{store-slug}` | Public website information used by the platform renderer (name, activity, address, contacts) |
| GET | `/sites/resolve-domain?domain=example.ir` | Maps a registered custom domain (`store_domains`) to the slug of its active store; 404 when unknown |
| GET | `/shops/{store-slug}` | Public GoldShop storefront: active categories and active products |
| GET | `/shops/{store-slug}/products/{product-slug}` | Public GoldShop product detail |

Storefront endpoints return 404 when the Store is inactive, the `gold-shop` module is
inactive in core, or the module is not actively assigned to that Store. Only active
categories and products of that Store are returned. `product_code`, `weight` and
workmanship fields are omitted when the Store settings hide them.

## Customer (`auth:sanctum`)

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/auth/user`, `/dashboard` | Session user, dashboard summary |
| POST | `/auth/logout` | Logout |
| GET/PUT | `/profile`, `/profile/password` | Profile and password |
| GET/POST | `/website-requests` | List own requests, submit a request with contacts (max 5) |
| GET | `/website-requests/{id}` | Own request detail with contacts (owner only) |
| PATCH | `/website-requests/{id}` | Edit own request while editable (owner only) |
| POST | `/website-requests/{id}/cancel` | Cancel own request while cancellable |
| GET | `/projects`, `/projects/{id}` | Own projects only (policy protected) |
| GET | `/stores`, `/stores/{id}` | Own websites only (policy protected) |
| GET | `/invoices` | Own invoices |

Admin notes are never included in customer responses.

## Administration (`auth:sanctum` + `admin` + ability gate)

| Method | Endpoint | Ability |
| --- | --- | --- |
| GET | `/admin/dashboard` | access-admin |
| GET | `/admin/customers`, `/admin/customers/{id}` | manage-customers |
| PATCH | `/admin/customers/{id}/status`, `/username` | manage-customers |
| POST | `/admin/customers/{id}/password`, `/impersonate` | manage-customers |
| GET/POST | `/admin/customers/{id}/invoices` | manage-customers |
| PATCH/DELETE | `/admin/customers/{id}/invoices/{invoice}` | manage-customers |
| GET | `/admin/website-requests?search=&status=&type=&date_from=&date_to=&page=` | manage-requests |
| GET | `/admin/website-requests/{id}` | manage-requests (includes contacts + audit history) |
| PATCH | `/admin/website-requests/{id}` | manage-requests (edit fields + contacts, recorded) |
| PATCH | `/admin/website-requests/{id}/status` | manage-requests (records reviewer + history) |
| POST | `/admin/website-requests/{id}/notes` | manage-requests (private note) |
| POST | `/admin/website-requests/{id}/apply-change` | manage-requests (account change requests) |
| GET | `/admin/staff` | manage-projects |
| GET/POST | `/admin/projects` | manage-projects |
| GET/PATCH | `/admin/projects/{id}` | manage-projects |
| GET/POST | `/admin/stores` | manage-stores |
| GET/PATCH | `/admin/stores/{id}` | manage-stores (edit, activate/deactivate, domains) |
| GET | `/admin/modules` | manage-stores (trusted manifests + install/migration status) |
| GET | `/admin/stores/{id}/modules` | manage-stores (installed/available modules + assignment status) |
| POST | `/admin/stores/{id}/modules` | manage-stores (body `{ "module": "gold-shop" }`, idempotent assignment) |
| PATCH | `/admin/stores/{id}/modules/{slug}` | manage-stores (body `{ "is_active": true\|false }`) |
| DELETE | `/admin/stores/{id}/modules/{slug}` | manage-stores (detach only; module data is preserved) |

### Request payload examples

`POST /website-requests` (website design):

```json
{
  "type": "website_design",
  "site_title": "سایت کافه راز",
  "business_name": "کافه راز",
  "business_activity": "کافه و رستوران",
  "business_address": "تهران، ولیعصر",
  "website_type": "corporate",
  "description": "توضیحات اختیاری",
  "contacts": [
    { "title": "دفتر مرکزی", "phone_number": "02112345678", "sort_order": 0 },
    { "title": "پشتیبانی", "phone_number": "09121234567", "sort_order": 1 }
  ]
}
```

Six contacts are rejected with HTTP 422 on the `contacts` field.

`PATCH /admin/website-requests/{id}/status`: `{ "status": "approved" }`.
Valid statuses: `pending_review`, `under_review`, `reviewed`, `approved`, `rejected`,
`cancelled`. Approval sets `reviewed_by` and `reviewed_at` and records a revision, and creates
no project or store.

`POST /admin/projects`: `user_id`, optional `website_request_id` (must belong to the same
customer), `title`, optional `description`, `status`, `start_date`, `expected_delivery_date`,
`completed_at`, `assigned_to`.

`POST /admin/stores`: `customer_id`, optional `project_id` (same customer), `name`, `slug`,
`status`, optional `primary_domain` (unique across all stores), `configuration`.

## GoldShop module (customer, per Store)

Every route below requires `auth:sanctum`, an active `gold-shop` assignment for `{store}` and
ownership/authorization through `gold-shop.access` (`GoldShopPolicy`). A `store_id` in the JSON
body is ignored; the route Store is the only tenant context. Cross-store record access returns
404 and access to another customer's Store returns 403.

| Method | Endpoint | Description |
| --- | --- | --- |
| GET/POST | `/stores/{store}/gold-shop/categories` | Paginated categories (`search`, `is_active`, `parent_id`) / create |
| PATCH/DELETE | `/stores/{store}/gold-shop/categories/{category}` | Update / safe delete (blocked while it has children or live products) |
| GET/POST | `/stores/{store}/gold-shop/products` | Paginated products (`search`, `category_id`, `is_active`, `purity`, `workmanship_type`, `sort`) / create |
| GET/PATCH/DELETE | `/stores/{store}/gold-shop/products/{product}` | Detail / update / soft delete |
| POST | `/stores/{store}/gold-shop/products/{product}/images` | Multipart upload (`image` JPG/PNG/WebP max 4 MB, `alt_text`, `sort_order`, `is_primary`) |
| PATCH/DELETE | `/stores/{store}/gold-shop/products/{product}/images/{image}` | Update metadata/primary flag / delete file and row |
| GET/PATCH | `/stores/{store}/gold-shop/settings` | Get / update per-Store GoldShop settings |

Product payload example:

```json
{
  "category_id": 3,
  "name": "انگشتر طرح رز",
  "slug": "rose-ring",
  "product_code": "RG-001",
  "weight": "4.250",
  "purity": 750,
  "workmanship_type": "percentage",
  "workmanship_value": "12.500",
  "stone_description": "سنگ نگین‌دار",
  "is_active": true,
  "sort_order": 1
}
```

- `weight` allows at most 3 decimals and is stored as DECIMAL. `purity` is 750 (18k) or 999 (24k).
- `workmanship_type`: `percentage` (value 0–100), `per_gram` or `fixed` (value ≥ 0).
- Category and product slugs are unique within each Store. Product slugs and product codes of
  soft-deleted products can be reused. `parent_id` and `category_id` must belong to the same
  Store.
- The GoldShop manifest declares `gold-shop.access`, `gold-shop.categories.manage`,
  `gold-shop.products.manage`, `gold-shop.images.manage` and `gold-shop.settings.manage`.
  Staff access is controlled by the core `manage-gold-shop` ability (admin/manager/developer).

Module installation is a deployment command, not an HTTP endpoint:

```bash
cd backend
php artisan modules:install gold-shop
```

Module assignment, activation and detachment happen only on a real Store. There is no
request-module or project-module relation.
