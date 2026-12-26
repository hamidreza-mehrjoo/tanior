import { NextResponse } from "next/server";

import { readSiteFile } from "@/lib/custom-sites";
import { fetchPublicSite } from "@/lib/site-data";
import { renderSitePage } from "@/lib/site-renderer";

export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ storeSlug: string; asset: string[] }> };

/**
 * Serves public files and Next.js pages of websites/<slug>/:
 * - files (images, css, ...) are served directly from the site folder
 * - page paths (products, contact, products/[slug], ...) render src/app/**.tsx
 */
export async function GET(request: Request, { params }: RouteContext) {
  const { storeSlug, asset } = await params;
  const file = await readSiteFile(storeSlug, asset);

  if (file) {
    return new NextResponse(new Uint8Array(file.content), {
      status: 200,
      headers: {
        "content-type": file.contentType,
        "cache-control": "no-cache",
        "x-content-type-options": "nosniff",
      },
    });
  }

  const siteData = await fetchPublicSite(storeSlug);

  if (siteData) {
    const searchParams: Record<string, string> = {};
    new URL(request.url).searchParams.forEach((value, key) => {
      searchParams[key] = value;
    });

    const basePath =
      request.headers.get("x-tanior-site-root") === "1" ? "" : `/site/${storeSlug}`;
    const html = await renderSitePage(storeSlug, siteData, asset, { basePath, searchParams });

    if (html) {
      return new NextResponse(html, {
        status: 200,
        headers: {
          "content-type": "text/html; charset=utf-8",
          "cache-control": "no-store",
          "x-content-type-options": "nosniff",
          "referrer-policy": "strict-origin-when-cross-origin",
        },
      });
    }
  }

  return new NextResponse("Not Found", {
    status: 404,
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
}
