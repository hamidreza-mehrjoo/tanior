export type UserRole = "admin" | "customer";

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
  | "password_change"
  | "username_change"
  | "general";

export type WebsiteType =
  | "corporate"
  | "ecommerce"
  | "real_estate"
  | "service"
  | "personal"
  | "other";

export type RequestStatus =
  | "pending"
  | "reviewing"
  | "accepted"
  | "rejected"
  | "in_progress"
  | "completed";

export interface WebsiteRequest {
  id: number;
  type: RequestType;
  type_label: string;
  business_name: string | null;
  business_activity: string | null;
  website_type: WebsiteType | null;
  website_type_label: string | null;
  description: string | null;
  status: RequestStatus;
  status_label: string;
  submitted_at: string | null;
  updated_at: string | null;
}

export interface AdminWebsiteRequest extends WebsiteRequest {
  admin_notes: string | null;
  customer?: User;
}

export interface Customer extends User {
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
      pending: number;
      reviewing: number;
      accepted: number;
      rejected: number;
      in_progress: number;
      completed: number;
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
      pending: number;
      reviewing: number;
      accepted: number;
      rejected: number;
      in_progress: number;
      completed: number;
      active: number;
    };
    recent_requests: WebsiteRequest[];
  };
}

export interface AdminDashboardSummary {
  data: {
    stats: {
      total_customers: number;
      total_requests: number;
      by_status: Record<RequestStatus, number>;
    };
    recent_customers: Customer[];
    recent_requests: AdminWebsiteRequest[];
  };
}
