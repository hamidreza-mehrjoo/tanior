import type { StorefrontData, StorefrontProductDetail } from "./types";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api/v1";

async function getStorefrontJson<T>(path: string): Promise<T | null> {
  try {
    const response = await fetch(`${API_URL}${path}`, {
      headers: { Accept: "application/json" },
      cache: "no-store",
    });
    if (!response.ok) return null;
    const payload = (await response.json()) as { data?: T };
    return payload.data ?? null;
  } catch {
    return null;
  }
}

/** Public storefront data comes from the Laravel API, which reads the central database. */
export function fetchStorefront(slug: string): Promise<StorefrontData | null> {
  return getStorefrontJson<StorefrontData>(`/shops/${encodeURIComponent(slug)}`);
}

export function fetchStorefrontProduct(
  slug: string,
  productSlug: string,
): Promise<StorefrontProductDetail | null> {
  return getStorefrontJson<StorefrontProductDetail>(
    `/shops/${encodeURIComponent(slug)}/products/${encodeURIComponent(productSlug)}`,
  );
}
