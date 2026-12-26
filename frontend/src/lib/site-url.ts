"use client";

import { useEffect, useState } from "react";

const SITE_DOMAIN = (process.env.NEXT_PUBLIC_SITE_DOMAIN ?? "tanior.ir")
  .toLowerCase()
  .replace(/^\.+|\.+$/g, "");

function isLocalHost(hostname: string): boolean {
  return hostname === "localhost" || hostname === "127.0.0.1" || hostname.endsWith(".localhost");
}

function buildUrl(slug: string, protocol: string, hostname: string, port: string): string {
  const host = isLocalHost(hostname)
    ? `${slug}.localhost${port ? `:${port}` : ""}`
    : `${slug}.${SITE_DOMAIN}`;
  return `${protocol}//${host}`;
}

/** Deterministic URL for SSR and the first client render (no hydration mismatch). */
export function initialSiteUrl(slug: string): string {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  try {
    const url = new URL(base);
    return buildUrl(slug, url.protocol, url.hostname, url.port);
  } catch {
    return `http://${slug}.localhost:3000`;
  }
}

/** Public URL of a customer site in the current browser: <slug>.localhost or <slug>.tanior.ir */
export function browserSiteUrl(slug: string): string {
  if (typeof window === "undefined") return initialSiteUrl(slug);
  const { protocol, hostname, port } = window.location;
  return buildUrl(slug, protocol, hostname, port);
}

/** Returns the customer site URL after mount, using the current browser host. */
export function useSiteUrl(slug: string): string {
  const [url, setUrl] = useState(() => initialSiteUrl(slug));

  useEffect(() => {
    setUrl(browserSiteUrl(slug));
  }, [slug]);

  return url;
}
