import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import vm from "node:vm";

import React from "react";
import * as jsxRuntime from "react/jsx-runtime";
import ts from "typescript";

import { resolveSitePath } from "./custom-sites";
import type { PublicSiteData } from "./site-data";
import type {
  StorefrontCategory,
  StorefrontProduct,
  StorefrontShop,
} from "./types";

const MAX_FILE_BYTES = 200_000;
const MAX_MODULES = 40;
const MODULE_TIMEOUT_MS = 2_000;
const ALLOWED_EXTENSIONS = [".tsx", ".ts", ".jsx", ".js"];
const STORE_IMAGE_CANDIDATES = [
  "public/store.jpg",
  "public/store.jpeg",
  "public/store.png",
  "public/store.webp",
];

type ModuleCache = Map<string, Record<string, unknown>>;

export type SiteRenderData = PublicSiteData & {
  base_path: string;
  store_image: string | null;
  map_url: string | null;
  map_embed_url: string | null;
  shop: StorefrontShop | null;
  categories: StorefrontCategory[];
  products: StorefrontProduct[];
};

export type RenderSitePageOptions = {
  /** URL prefix of the site ("/site/<slug>" or "" on a customer domain). */
  basePath?: string;
  searchParams?: Record<string, string>;
};

type PageMatch = {
  entry: string;
  params: Record<string, string>;
};

// Next.js blocks a direct import of react-dom/server in app routes, so the
// renderer is loaded from Node at runtime with the platform's own react-dom.
let staticRenderer: ((node: React.ReactNode) => string) | null = null;

function renderToStaticMarkup(node: React.ReactNode): string {
  if (!staticRenderer) {
    const host = process as unknown as {
      getBuiltinModule?: (id: string) => {
        createRequire?: (filename: string) => (id: string) => unknown;
      };
    };
    const moduleBuiltin = host.getBuiltinModule?.("module");
    const nodeRequire = moduleBuiltin?.createRequire?.(path.join(process.cwd(), "package.json"));

    if (typeof nodeRequire !== "function") {
      throw new Error("Server renderer is not available");
    }

    const mod = nodeRequire("react-dom/server") as {
      renderToStaticMarkup: (value: React.ReactNode) => string;
    };
    staticRenderer = mod.renderToStaticMarkup;
  }

  return staticRenderer(node);
}

type RenderContext = {
  siteSrc: string;
  data: SiteRenderData;
  modules: ModuleCache;
  count: number;
};

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function isFile(filePath: string): boolean {
  try {
    return statSync(filePath).isFile();
  } catch {
    return false;
  }
}

function childDirectories(dir: string): string[] {
  try {
    return readdirSync(dir, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name);
  } catch {
    return [];
  }
}

function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

/**
 * Finds the page file for a URL path inside websites/<slug>/src/app/.
 * Static folders win over dynamic ones, like Next.js ([slug]).
 */
function resolvePage(
  appDir: string,
  segments: string[],
  index: number,
  params: Record<string, string>,
): PageMatch | null {
  if (index === segments.length) {
    const entry = path.join(appDir, "page.tsx");
    return isFile(entry) ? { entry, params } : null;
  }

  const segment = segments[index];
  if (segment === "" || segment === "." || segment === ".." || segment.startsWith(".")) {
    return null;
  }

  const directories = childDirectories(appDir);

  if (directories.includes(segment)) {
    const literal = resolvePage(path.join(appDir, segment), segments, index + 1, params);
    if (literal) return literal;
  }

  for (const name of directories) {
    const match = /^\[([A-Za-z0-9_]+)\]$/.exec(name);
    if (!match) continue;

    const dynamic = resolvePage(path.join(appDir, name), segments, index + 1, {
      ...params,
      [match[1]]: safeDecode(segment),
    });
    if (dynamic) return dynamic;
  }

  return null;
}

/** Finds an optional store photo inside websites/<slug>/public/store.*. */
function detectStoreImage(siteDir: string, slug: string): string | null {
  for (const relative of STORE_IMAGE_CANDIDATES) {
    if (isFile(path.join(siteDir, ...relative.split("/")))) {
      return `/site/${slug}/${relative}`;
    }
  }
  return null;
}

/** Resolves a local site import ("@/components/X" or "./X") inside websites/<slug>/src. */
function resolveLocalImport(fromDir: string, request: string, siteSrc: string): string | null {
  let base: string;

  if (request.startsWith("@/")) {
    base = path.join(siteSrc, request.slice(2));
  } else if (request.startsWith("./") || request.startsWith("../")) {
    base = path.resolve(fromDir, request);
  } else {
    return null;
  }

  const candidates = [
    base,
    ...ALLOWED_EXTENSIONS.map((extension) => base + extension),
    ...ALLOWED_EXTENSIONS.map((extension) => path.join(base, "index" + extension)),
  ];

  for (const candidate of candidates) {
    const resolved = path.resolve(candidate);
    if (resolved !== siteSrc && !resolved.startsWith(siteSrc + path.sep)) continue;
    if (!ALLOWED_EXTENSIONS.includes(path.extname(resolved).toLowerCase())) continue;
    if (isFile(resolved)) return resolved;
  }

  return null;
}

/**
 * Transpiles and runs one trusted site module inside a restricted VM context.
 * Only "react", "react/jsx-runtime", "@/lib/site" and local files of this
 * site can be imported. Node APIs (fs, process, ...) are not available.
 */
function loadSiteModule(filePath: string, context: RenderContext): Record<string, unknown> {
  const cached = context.modules.get(filePath);
  if (cached) return cached;

  if (context.count >= MAX_MODULES) {
    throw new Error("Too many site modules");
  }
  context.count += 1;

  const stat = statSync(filePath);
  if (!stat.isFile() || stat.size > MAX_FILE_BYTES) {
    throw new Error("Site module is not readable");
  }

  const source = readFileSync(filePath, "utf8");
  const output = ts.transpileModule(source, {
    compilerOptions: {
      jsx: ts.JsxEmit.ReactJSX,
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true,
    },
    fileName: path.basename(filePath),
  }).outputText;

  const exportsObject: Record<string, unknown> = {};
  context.modules.set(filePath, exportsObject);

  const dir = path.dirname(filePath);

  const requireFn = (id: string): unknown => {
    if (id === "react") return React;
    if (id === "react/jsx-runtime" || id === "react/jsx-dev-runtime") return jsxRuntime;
    if (id === "@/lib/site") {
      return { getSiteData: async () => context.data };
    }
    if (id.endsWith(".css")) {
      // Styles come from Tailwind classes in the page markup.
      return {};
    }

    const local = resolveLocalImport(dir, id, context.siteSrc);
    if (!local) {
      throw new Error(`Module not allowed: ${id}`);
    }

    return loadSiteModule(local, context);
  };

  const sandbox: Record<string, unknown> = {
    exports: exportsObject,
    module: { exports: exportsObject },
    require: requireFn,
    console: {
      log: () => undefined,
      info: () => undefined,
      warn: () => undefined,
      error: () => undefined,
      debug: () => undefined,
    },
  };

  const vmContext = vm.createContext(sandbox);
  const wrapped = `(function (exports, require, module) {\n${output}\n})(exports, require, module);`;
  new vm.Script(wrapped, { filename: path.basename(filePath) }).runInContext(vmContext, {
    timeout: MODULE_TIMEOUT_MS,
  });

  return exportsObject;
}

/**
 * Renders one page of websites/<slug>/ with the platform React/Next.
 * - []               → src/app/page.tsx
 * - ["products"]     → src/app/products/page.tsx
 * - ["products","x"] → src/app/products/[slug]/page.tsx (params.slug = "x")
 * Returns null when the page does not exist or rendering fails.
 */
export async function renderSitePage(
  slug: string,
  data: PublicSiteData,
  segments: string[] = [],
  options: RenderSitePageOptions = {},
): Promise<string | null> {
  const siteDir = resolveSitePath(slug);
  if (!siteDir) return null;

  const siteSrc = path.join(siteDir, "src");
  const appDir = path.join(siteSrc, "app");
  const match = resolvePage(appDir, segments, 0, {});
  if (!match) return null;

  const basePath = options.basePath ?? `/site/${slug}`;
  const configuredImage =
    typeof data.store_image === "string" && data.store_image.trim() !== ""
      ? data.store_image.trim()
      : null;

  const renderData: SiteRenderData = {
    ...data,
    base_path: basePath,
    store_image: configuredImage ?? detectStoreImage(siteDir, slug),
    map_url: typeof data.map_url === "string" && data.map_url.trim() !== "" ? data.map_url.trim() : null,
    map_embed_url:
      typeof data.map_embed_url === "string" && data.map_embed_url.trim() !== ""
        ? data.map_embed_url.trim()
        : null,
    shop: data.shop ?? null,
    categories: data.categories ?? [],
    products: data.products ?? [],
  };

  try {
    const context: RenderContext = { siteSrc, data: renderData, modules: new Map(), count: 0 };
    const pageModule = loadSiteModule(match.entry, context);
    const component = pageModule.default;

    if (typeof component !== "function") return null;

    const props = { params: match.params, searchParams: options.searchParams ?? {} };
    let tree: unknown = (component as (props: Record<string, unknown>) => unknown)(props);
    if (tree && typeof (tree as Promise<unknown>).then === "function") {
      tree = await tree;
    }

    const markup = renderToStaticMarkup(tree as React.ReactNode);
    const name = (data.business_name ?? data.store.name).trim();
    const title = escapeHtml(name);
    const activity = (data.business_activity ?? "").trim();
    const address = (data.business_address ?? "").trim();
    const description = escapeHtml(
      [name, activity, address ? `آدرس: ${address}` : "", "مراجعه حضوری • بدون فروش اینترنتی"]
        .filter(Boolean)
        .join(" — ")
        .slice(0, 160),
    );
    const primaryPhone = (data.contacts ?? []).find((c) => c.phone_number?.trim())?.phone_number?.trim() ?? "";
    const jsonLd = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "JewelryStore",
      name,
      description: [name, activity, address].filter(Boolean).join(" — "),
      address: address
        ? { "@type": "PostalAddress", streetAddress: address, addressCountry: "IR" }
        : undefined,
      telephone: primaryPhone || undefined,
      url: basePath ? undefined : undefined,
    }).replace(/</g, "\\u003c");

    return `<!doctype html>
<html lang="fa" dir="rtl">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  <meta name="description" content="${description}">
  <meta name="robots" content="index, follow">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="fa_IR">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${description}">
  <meta name="twitter:card" content="summary">
  <meta name="twitter:title" content="${title}">
  <meta name="twitter:description" content="${description}">
  <script type="application/ld+json">${jsonLd}</script>
  <link rel="stylesheet" href="/site-assets/vazirmatn.css">
  <script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>
</head>
<body>${markup}</body>
</html>`;
  } catch (error) {
    console.error(
      `[site-renderer] Could not render site "${slug}" page "/${segments.join("/")}".`,
      error,
    );
    return null;
  }
}

/**
 * Renders websites/<slug>/src/app/page.tsx with the platform React/Next.
 * Returns null when the site has no page or rendering fails, so the caller
 * can show the default preview page.
 */
export async function renderSiteProject(
  slug: string,
  data: PublicSiteData,
): Promise<string | null> {
  return renderSitePage(slug, data, [], { basePath: `/site/${slug}` });
}
