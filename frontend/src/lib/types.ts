export type UserRole = "admin" | "customer" | "manager" | "support_staff" | "developer";

export interface User {
  id: number;
  first_name: string;
  last_name: string;
  full_name: string;
  username: string;
  mobile: string;
  email: string | null;
  role: UserRole;
  created_at: string | null;
}

export type RequestType =
  | "website_design"
  | "website_changes"
  | "username_change"
  | "general";

export type RequestStatus =
  | "pending_review"
  | "under_review"
  | "reviewed"
  | "approved"
  | "rejected"
  | "cancelled";

export interface RequestContact {
  id?: number;
  title: string;
  phone_number: string;
  sort_order?: number;
}

export interface RequestRevision {
  id: number;
  action: string;
  action_label: string;
  changes: Record<string, { from: unknown; to: unknown }> | null;
  actor?: { id: number; full_name: string; role: UserRole } | null;
  created_at: string | null;
}

export interface WebsiteRequest {
  id: number;
  type: RequestType;
  type_label: string;
  site_title: string | null;
  business_name: string | null;
  business_activity: string | null;
  business_address: string | null;
  description: string | null;
  status: RequestStatus;
  status_label: string;
  contacts?: RequestContact[];
  can_edit?: boolean;
  can_cancel?: boolean;
  reviewed_at?: string | null;
  submitted_at: string | null;
  updated_at: string | null;
}

export interface AdminWebsiteRequest extends WebsiteRequest {
  admin_notes: string | null;
  revisions?: RequestRevision[];
  reviewer?: { id: number; full_name: string } | null;
  customer?: User;
  store?: { id: number; name: string; slug: string } | null;
}

export interface Customer extends User {
  is_active: boolean;
  requests_count?: number;
  registered_at?: string | null;
}

export interface PaginationMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface Paginated<T> {
  data: T[];
  links?: Record<string, string | null>;
  meta: PaginationMeta;
}

export interface AdminCustomerDetail {
  data: {
    customer: Customer;
    stats: {
      total: number;
      pending_review: number;
      under_review: number;
      reviewed: number;
      approved: number;
      rejected: number;
      cancelled: number;
      stores: number;
    };
    requests: {
      data: AdminWebsiteRequest[];
      meta: PaginationMeta;
    };
  };
}

export interface CustomerDashboardSummary {
  data: {
    stats: {
      total: number;
      pending_review: number;
      under_review: number;
      reviewed: number;
      approved: number;
      rejected: number;
      cancelled: number;
      active: number;
      stores: number;
    };
    recent_requests: WebsiteRequest[];
  };
}

export type StoreStatus = "active" | "inactive";

export interface StoreDomain {
  id: number;
  domain: string;
  type: string;
  is_primary: boolean;
  verified_at: string | null;
}

export interface Store {
  id: number;
  uuid: string;
  customer_id: number;
  website_request_id?: number | null;
  name: string;
  slug: string;
  status: StoreStatus;
  status_label: string;
  primary_domain: string | null;
  configuration: Record<string, unknown> | null;
  customer?: { id: number; full_name: string; username: string; mobile: string };
  domains?: StoreDomain[];
  modules?: StoreModuleInfo[];
  created_at: string | null;
  updated_at: string | null;
}

export interface StoreModuleInfo {
  id: number;
  name: string;
  slug: string;
  version: string;
  description?: string | null;
  is_active: boolean;
  assigned_at: string | null;
  installed_at?: string | null;
  migration_status?: string | null;
}

export interface PlatformModuleStatus {
  id: number | null;
  slug: string;
  name: string;
  name_fa: string | null;
  version: string | null;
  latest_version?: string | null;
  description: string | null;
  category: string | null;
  website_categories: string[];
  permissions: string[];
  installed: boolean;
  installed_at: string | null;
  migration_status: string;
  core_active: boolean;
  is_assigned: boolean;
  is_active: boolean;
  assigned_at: string | null;
}

export type GoldWorkmanshipType = "percentage" | "per_gram" | "fixed";

export interface GoldCategory {
  id: number;
  store_id: number;
  parent_id: number | null;
  name: string;
  slug: string;
  description: string | null;
  sort_order: number;
  is_active: boolean;
  parent?: { id: number; name: string } | null;
  products_count?: number;
  created_at: string | null;
  updated_at: string | null;
}

export interface GoldProductImage {
  id: number;
  store_id: number;
  product_id: number;
  media_id: number | null;
  image_path: string;
  url: string | null;
  alt_text: string | null;
  sort_order: number;
  is_primary: boolean;
  created_at: string | null;
}

export interface GoldProduct {
  id: number;
  store_id: number;
  category_id: number | null;
  category?: { id: number; name: string; slug: string } | null;
  name: string;
  slug: string;
  description: string | null;
  product_code: string | null;
  weight: string;
  purity: number;
  workmanship_type: GoldWorkmanshipType;
  workmanship_value: string;
  tax_percent: string;
  sale_profit: string;
  accessories: string;
  stone_description: string | null;
  is_active: boolean;
  is_available: boolean;
  sort_order: number;
  images?: GoldProductImage[];
  created_at: string | null;
  updated_at: string | null;
  deleted_at?: string | null;
}

export interface GoldShopSettings {
  id: number;
  store_id: number;
  shop_display_name: string | null;
  currency: string;
  default_purity: number | null;
  show_product_weight: boolean;
  show_workmanship: boolean;
  show_product_code: boolean;
  created_at: string | null;
  updated_at: string | null;
}

export type InvoiceStatus = "unpaid" | "paid" | "expired";

export interface InvoiceItem {
  id: number;
  title: string;
  subject: string | null;
  type: string | null;
  start_date: string | null;
  end_date: string | null;
  amount: number;
}

export interface Invoice {
  id: number;
  number: string;
  title: string;
  status: InvoiceStatus;
  status_label: string;
  action_label: string;
  total_amount: number;
  issued_at: string | null;
  due_at: string | null;
  notes: string | null;
  items: InvoiceItem[];
  created_at: string | null;
}

export interface StorefrontShop {
  display_name: string | null;
  currency: string;
  default_purity: number | null;
  show_product_weight: boolean;
  show_workmanship: boolean;
  show_product_code: boolean;
}

export interface StorefrontCategory {
  id: number;
  parent_id: number | null;
  name: string;
  slug: string;
  description: string | null;
  products_count: number;
}

export interface StorefrontImage {
  id: number;
  url: string | null;
  alt_text: string | null;
  is_primary: boolean;
}

export interface GoldPrices {
  gold_24: number;
  gold_18: number;
  updated_at: string | null;
}

export interface StorefrontProduct {
  id: number;
  category_id: number | null;
  category: { id: number; name: string; slug: string } | null;
  name: string;
  slug: string;
  description: string | null;
  product_code?: string | null;
  weight?: string | null;
  purity: number;
  is_available?: boolean;
  final_price?: number | null;
  workmanship_type?: GoldWorkmanshipType | null;
  workmanship_value?: string | null;
  stone_description: string | null;
  images: StorefrontImage[];
}

export interface StorefrontStore {
  name: string;
  slug: string;
}

export interface StorefrontData {
  store: StorefrontStore;
  shop: StorefrontShop;
  categories: StorefrontCategory[];
  products: StorefrontProduct[];
}

export interface StorefrontProductDetail {
  store: StorefrontStore;
  shop: StorefrontShop;
  product: StorefrontProduct;
}

export interface AdminDashboardSummary {
  data: {
    stats: {
      total_customers: number;
      total_requests: number;
      total_stores: number;
      by_status: Record<RequestStatus, number>;
    };
    recent_customers: Customer[];
    recent_requests: AdminWebsiteRequest[];
    recent_stores: Store[];
  };
}
