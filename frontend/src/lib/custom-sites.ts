import { promises as fs } from "node:fs";
import path from "node:path";

/** Same format as the Store slug: lowercase letters, numbers and single dashes. */
export const SITE_SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const CONTENT_TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".htm": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".otf": "font/otf",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".mp3": "audio/mpeg",
  ".pdf": "application/pdf",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
};

// Files that belong to the Next.js project, not to public site assets.
const BLOCKED_SEGMENTS = new Set(["node_modules"]);
const BLOCKED_FILES = new Set([
  "package.json",
  "package-lock.json",
  "tsconfig.json",
  "next-env.d.ts",
  "next.config.ts",
  "readme.md",
]);

export function isValidSiteSlug(slug: string): boolean {
  return SITE_SLUG_PATTERN.test(slug);
}

/** Root folder that holds one folder per customer site: <project>/websites. */
export function websitesRoot(): string {
  const configured = process.env.WEBSITES_DIR;
  if (configured && configured.trim() !== "") return path.resolve(configured);
  return path.resolve(process.cwd(), "..", "websites");
}

/** Absolute path inside one site folder, or null when the slug/asset path is unsafe. */
export function resolveSitePath(slug: string, segments: string[] = []): string | null {
  if (!isValidSiteSlug(slug)) return null;

  const siteDir = path.resolve(websitesRoot(), slug);
  const target = path.resolve(siteDir, ...segments);

  if (target !== siteDir && !target.startsWith(siteDir + path.sep)) return null;

  return target;
}

/** Reads a file from websites/<slug>/ with its content type. Returns null when missing. */
export async function readSiteFile(
  slug: string,
  segments: string[],
): Promise<{ content: Buffer; contentType: string } | null> {
  if (segments.length === 0) return null;

  // Never serve dotfiles (.env.local, ...), source folders or path tricks.
  if (
    segments.some(
      (segment) =>
        segment === "" ||
        segment === "." ||
        segment === ".." ||
        segment.startsWith(".") ||
        segment.includes("\0") ||
        segment.includes("/") ||
        segment.includes("\\") ||
        BLOCKED_SEGMENTS.has(segment.toLowerCase()),
    )
  ) {
    return null;
  }

  const fileName = segments[segments.length - 1].toLowerCase();
  if (BLOCKED_FILES.has(fileName)) return null;

  const extension = path.extname(fileName);
  const contentType = CONTENT_TYPES[extension];
  if (!contentType) return null;

  const target = resolveSitePath(slug, segments);
  if (!target) return null;

  try {
    const stat = await fs.stat(target);
    if (!stat.isFile()) return null;

    const content = await fs.readFile(target);

    return { content, contentType };
  } catch {
    return null;
  }
}

/**
 * Relative links inside the HTML (style.css, images/logo.png) must point to
 * /site/<slug>/... so the base tag is added when the site does not have one.
 */
export function injectBaseTag(html: string, slug: string): string {
  if (/<base[\s>]/i.test(html)) return html;

  const base = `<base href="/site/${slug}/">`;

  if (/<head[^>]*>/i.test(html)) {
    return html.replace(/<head[^>]*>/i, (match) => `${match}\n    ${base}`);
  }

  return `${base}\n${html}`;
}

/** Reads websites/<slug>/index.html. Returns null when the folder has no site yet. */
export async function readSiteIndex(slug: string): Promise<string | null> {
  const file = await readSiteFile(slug, ["index.html"]);
  if (!file) return null;

  return injectBaseTag(file.content.toString("utf8"), slug);
}
