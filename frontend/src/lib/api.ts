const ENV_API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api/v1";

/**
 * Use the same host name as the open page, so the Sanctum cookie belongs to
 * that host. Otherwise "localhost" cookies are not sent from "127.0.0.1".
 */
function resolveApiUrl(): string {
  if (typeof window === "undefined") return ENV_API_URL;

  try {
    const url = new URL(ENV_API_URL);
    if (url.hostname === "localhost" || url.hostname === "127.0.0.1") {
      url.hostname = window.location.hostname;
    }
    return url.toString().replace(/\/$/, "");
  } catch {
    return ENV_API_URL;
  }
}

const API_URL = resolveApiUrl();

/** Origin of the Laravel app, used for the Sanctum CSRF cookie endpoint. */
export const API_ORIGIN = API_URL.replace(/\/api\/v\d+\/?$/, "");

export class ApiError extends Error {
  status: number;
  errors: Record<string, string[]>;

  constructor(status: number, message: string, errors: Record<string, string[]> = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }
}

let csrfPromise: Promise<void> | null = null;

function readCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

async function refreshCsrfCookie(): Promise<void> {
  await fetch(`${API_ORIGIN}/sanctum/csrf-cookie`, {
    credentials: "include",
    headers: { Accept: "application/json" },
  });
}

async function ensureCsrfCookie(): Promise<void> {
  if (!csrfPromise) {
    csrfPromise = refreshCsrfCookie().catch((error) => {
      csrfPromise = null;
      throw error;
    });
  }
  await csrfPromise;
}

interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  signal?: AbortSignal;
  /** Skip the automatic redirect flags; errors are always thrown. */
  raw?: boolean;
}

async function performRequest<T>(path: string, options: RequestOptions): Promise<T> {
  const method = options.method ?? "GET";
  const headers = new Headers({ Accept: "application/json" });
  const isFormData = typeof FormData !== "undefined" && options.body instanceof FormData;

  if (options.body !== undefined && !isFormData) headers.set("Content-Type", "application/json");

  const token = readCookie("XSRF-TOKEN");
  if (token) headers.set("X-XSRF-TOKEN", token);

  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body:
      options.body === undefined
        ? undefined
        : isFormData
          ? (options.body as FormData)
          : JSON.stringify(options.body),
    credentials: "include",
    cache: "no-store",
    signal: options.signal,
  });

  if (response.status === 204) return undefined as T;

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      (payload && typeof payload.message === "string" && payload.message) ||
      (response.status === 401
        ? "برای ادامه باید وارد حساب خود شوید."
        : response.status === 403
          ? "شما به این بخش دسترسی ندارید."
          : "درخواست انجام نشد. دوباره تلاش کنید.");

    throw new ApiError(response.status, message, payload?.errors ?? {});
  }

  return payload as T;
}

/**
 * Centralised TANIOR API client. All data comes from the Laravel backend.
 * Cookie-based Sanctum authentication: every write request needs a CSRF token.
 */
export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const method = options.method ?? "GET";
  const mutating = method !== "GET";

  if (mutating) {
    const token = readCookie("XSRF-TOKEN");
    if (!token) await ensureCsrfCookie();
  }

  try {
    return await performRequest<T>(path, options);
  } catch (error) {
    // Expired CSRF token or session: refresh the cookie once and retry.
    if (mutating && error instanceof ApiError && error.status === 419) {
      await refreshCsrfCookie();
      return performRequest<T>(path, options);
    }
    throw error;
  }
}

export const api = {
  get: <T>(path: string, signal?: AbortSignal) => apiRequest<T>(path, { signal }),
  post: <T>(path: string, body?: unknown) => apiRequest<T>(path, { method: "POST", body }),
  upload: <T>(path: string, formData: FormData) =>
    apiRequest<T>(path, { method: "POST", body: formData }),
  put: <T>(path: string, body?: unknown) => apiRequest<T>(path, { method: "PUT", body }),
  patch: <T>(path: string, body?: unknown) => apiRequest<T>(path, { method: "PATCH", body }),
  delete: <T>(path: string) => apiRequest<T>(path, { method: "DELETE" }),
};

export function fieldError(error: unknown, field: string): string | undefined {
  if (error instanceof ApiError) return error.errors[field]?.[0];
  return undefined;
}
