import { type NextRequest, NextResponse } from "next/server";

import { isValidSiteSlug, readSiteIndex } from "@/lib/custom-sites";
import { fetchPublicSite } from "@/lib/site-data";
import { renderSitePage } from "@/lib/site-renderer";
import { renderDefaultSite, renderSiteTemplate } from "@/lib/site-template";

export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ storeSlug: string }> };

/**
 * The website URL /site/<slug> reads the site only from websites/<slug>/.
 * - index.html: manual site, placeholders are filled with database values.
 * - src/app/page.tsx: Next.js site rendered by the platform Next.js/React.
 * - neither: default "under development" page when the store exists.
 */
export async function GET(request: NextRequest, { params }: RouteContext) {
  const { storeSlug } = await params;

  if (!isValidSiteSlug(storeSlug)) {
    return new NextResponse("Not Found", { status: 404 });
  }

  const html = await readSiteIndex(storeSlug);
  const siteData = await fetchPublicSite(storeSlug);

  if (html === null && siteData === null) {
    return new NextResponse("Not Found", {
      status: 404,
      headers: { "content-type": "text/plain; charset=utf-8" },
    });
  }

  let rendered: string;

  if (html !== null) {
    rendered = renderSiteTemplate(html, siteData);
  } else {
    // On a customer domain the site is served from the domain root (""),
    // on /site/<slug> links must keep the /site/<slug> prefix.
    const basePath = request.headers.get("x-tanior-site-root") === "1" ? "" : `/site/${storeSlug}`;
    const projectHtml = await renderSitePage(storeSlug, siteData!, [], { basePath });
    rendered = projectHtml ?? renderDefaultSite(siteData!);
  }

  return new NextResponse(rendered, {
    status: 200,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
      "referrer-policy": "strict-origin-when-cross-origin",
    },
  });
}
