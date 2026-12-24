import { readFile } from "node:fs/promises";
import path from "node:path";

/** One shared copy of the project fonts, used by all customer sites. */
const FONT_FILES: Record<string, string> = {
  "vazirmatn-regular.woff2": "Vazirmatn-Regular.woff2",
  "vazirmatn-medium.woff2": "Vazirmatn-Medium.woff2",
  "vazirmatn-semibold.woff2": "Vazirmatn-SemiBold.woff2",
  "vazirmatn-bold.woff2": "Vazirmatn-Bold.woff2",
};

type RouteContext = { params: Promise<{ file: string }> };

export async function GET(_request: Request, { params }: RouteContext) {
  const { file } = await params;
  const source = FONT_FILES[file];

  if (!source) {
    return new Response("Not Found", { status: 404 });
  }

  try {
    const content = await readFile(path.join(process.cwd(), "src", "app", "fonts", source));

    return new Response(new Uint8Array(content), {
      status: 200,
      headers: {
        "content-type": "font/woff2",
        "cache-control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return new Response("Not Found", { status: 404 });
  }
}
