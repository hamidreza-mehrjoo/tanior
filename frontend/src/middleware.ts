import { NextResponse, type NextRequest } from "next/server";

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api/v1").replace(/\/+$/, "");

type DomainCacheEntry = { slug: string | null; expiresAt: number };
const domainCache = new Map<string, DomainCacheEntry>();
const FOUND_TTL_MS = 60_000;
const NOT_FOUND_TTL_MS = 15_000;

/** Hosts of the main platform, not a customer site subdomain. */
function platformHosts(): Set<string> {
  const raw = process.env.PLATFORM_HOSTS ?? "localhost,127.0.0.1,tanior.ir,www.tanior.ir";
  return new Set(
    raw
      .split(",")
      .map((host) => host.trim().toLowerCase())
      .filter((host) => host !== ""),
  );
}

/** Base domain of customer sites: <slug>.tanior.ir */
function sitesDomain(): string {
  return (process.env.SITE_DOMAIN ?? "tanior.ir").toLowerCase().replace(/^\.+|\.+$/g, "");
}

/** Returns the site slug for a host like "mehrjoo-golden.localhost" or "mehrjoo-golden.tanior.ir". */
function slugFromHost(hostname: string): string | null {
  if (hostname.endsWith(".localhost")) {
    return hostname.slice(0, -".localhost".length) || null;
  }

  const suffix = "." + sitesDomain();
  if (hostname.endsWith(suffix)) {
    const sub = hostname.slice(0, -suffix.length);
    // Only one level: mehrjoo-golden.tanior.ir, not a.b.tanior.ir
    return sub !== "" && !sub.includes(".") ? sub : null;
  }

  return null;
}

/** Looks up a registered custom domain (store_domains) through the Laravel API. */
async function resolveCustomDomain(hostname: string): Promise<string | null> {
  const now = Date.now();
  const cached = domainCache.get(hostname);
  if (cached && cached.expiresAt > now) {
    return cached.slug;
  }

  const candidates = hostname.startsWith("www.") ? [hostname, hostname.slice(4)] : [hostname];

  for (const candidate of candidates) {
    try {
      const response = await fetch(
        `${API_URL}/sites/resolve-domain?domain=${encodeURIComponent(candidate)}`,
        {
          headers: { Accept: "application/json" },
          cache: "no-store",
          signal: AbortSignal.timeout(1_500),
        },
      );

      if (!response.ok) continue;

      const payload = (await response.json()) as { data?: { slug?: string } };
      const slug = payload.data?.slug;

      if (slug && SLUG_PATTERN.test(slug)) {
        domainCache.set(hostname, { slug, expiresAt: now + FOUND_TTL_MS });
        return slug;
      }
    } catch {
      // API unavailable or timeout: treat as not found for now.
    }
  }

  domainCache.set(hostname, { slug: null, expiresAt: now + NOT_FOUND_TTL_MS });
  return null;
}

/** Rewrites a request on a customer domain to the internal /site/<slug> routes. */
function serveSite(request: NextRequest, slug: string) {
  const { pathname } = request.nextUrl;

  // Shared platform files stay on their own paths.
  if (
    pathname.startsWith("/_next/") ||
    pathname.startsWith("/site-assets/") ||
    pathname.startsWith("/api/") ||
    pathname === "/favicon.ico"
  ) {
    return NextResponse.next();
  }

  // Clean URLs on the site domain: /site/<slug>/x → /x.
  if (pathname === `/site/${slug}` || pathname.startsWith(`/site/${slug}/`)) {
    const url = request.nextUrl.clone();
    const rest = pathname.slice(`/site/${slug}`.length).replace(/^\/+/, "");
    url.pathname = rest === "" ? "/" : `/${rest}`;
    return NextResponse.redirect(url, 308);
  }

  // A customer domain must not expose another site or the platform paths.
  if (pathname === "/site" || pathname.startsWith("/site/")) {
    return new NextResponse("Not Found", {
      status: 404,
      headers: { "content-type": "text/plain; charset=utf-8" },
    });
  }

  const url = request.nextUrl.clone();
  const rest = pathname.replace(/^\/+/, "");
  url.pathname = rest === "" ? `/site/${slug}` : `/site/${slug}/${rest}`;

  // Tell the renderer that links and images live at the domain root.
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-tanior-site-root", "1");

  return NextResponse.rewrite(url, { request: { headers: requestHeaders } });
}

/**
 * Serves each customer website on its own domain:
 * - local:           http://<slug>.localhost:3000/
 * - production:      https://<slug>.tanior.ir/
 * - custom domain:   https://example.ir/  (registered in store_domains)
 * The main platform hosts are not changed.
 */
export async function middleware(request: NextRequest) {
  const host = (request.headers.get("host") ?? "").toLowerCase().split(":")[0].replace(/\.$/, "");

  if (host === "" || platformHosts().has(host)) {
    return NextResponse.next();
  }

  let slug = slugFromHost(host);
  if (!slug || !SLUG_PATTERN.test(slug)) {
    slug = await resolveCustomDomain(host);
  }

  if (!slug) {
    return NextResponse.next();
  }

  return serveSite(request, slug);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image).*)"],
};
