export type PublicSiteContact = {
  title: string;
  phone_number: string;
};

export type PublicSiteData = {
  store: { name: string; slug: string };
  business_name: string | null;
  business_activity: string | null;
  business_address: string | null;
  description: string | null;
  contacts: PublicSiteContact[];
};

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api/v1";

/** Reads the current website information from the Laravel API (no cache). */
export async function fetchPublicSite(slug: string): Promise<PublicSiteData | null> {
  try {
    const response = await fetch(`${API_URL}/sites/${encodeURIComponent(slug)}`, {
      headers: { Accept: "application/json" },
      cache: "no-store",
    });
    if (!response.ok) return null;
    const payload = (await response.json()) as { data?: PublicSiteData };
    return payload.data ?? null;
  } catch {
    return null;
  }
}
