import { NextResponse } from "next/server";

import { readSiteFile } from "@/lib/custom-sites";

export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ storeSlug: string; asset: string[] }> };

/** Serves files such as style.css, app.js and images from websites/<slug>/. */
export async function GET(_request: Request, { params }: RouteContext) {
  const { storeSlug, asset } = await params;
  const file = await readSiteFile(storeSlug, asset);

  if (!file) {
    return new NextResponse("Not Found", {
      status: 404,
      headers: { "content-type": "text/plain; charset=utf-8" },
    });
  }

  return new NextResponse(new Uint8Array(file.content), {
    status: 200,
    headers: {
      "content-type": file.contentType,
      "cache-control": "no-cache",
      "x-content-type-options": "nosniff",
    },
  });
}
