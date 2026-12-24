import { type NextRequest, NextResponse } from "next/server";

import { isValidSiteSlug, readSiteIndex } from "@/lib/custom-sites";

export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ storeSlug: string }> };

/**
 * The website URL /site/<slug> reads the site only from websites/<slug>/.
 * Every customer website lives in its own folder in the shared websites folder.
 */
export async function GET(_request: NextRequest, { params }: RouteContext) {
  const { storeSlug } = await params;

  if (!isValidSiteSlug(storeSlug)) {
    return new NextResponse("Not Found", { status: 404 });
  }

  const html = await readSiteIndex(storeSlug);

  if (html === null) {
    return new NextResponse("Not Found", {
      status: 404,
      headers: { "content-type": "text/plain; charset=utf-8" },
    });
  }

  return new NextResponse(html, {
    status: 200,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}
