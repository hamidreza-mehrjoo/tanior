import { readFileSync, statSync } from "node:fs";
import path from "node:path";
import vm from "node:vm";

import React from "react";
import * as jsxRuntime from "react/jsx-runtime";
import ts from "typescript";

import { resolveSitePath } from "./custom-sites";
import type { PublicSiteData } from "./site-data";

const MAX_FILE_BYTES = 200_000;
const MAX_MODULES = 40;
const MODULE_TIMEOUT_MS = 2_000;
const ALLOWED_EXTENSIONS = [".tsx", ".ts", ".jsx", ".js"];

type ModuleCache = Map<string, Record<string, unknown>>;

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
  data: PublicSiteData;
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
      // Styles come from src/app/globals.css, which the renderer injects.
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

function readSiteCss(siteSrc: string): string {
  const cssPath = path.join(siteSrc, "app", "globals.css");
  if (!isFile(cssPath)) return "";

  try {
    const stat = statSync(cssPath);
    if (stat.size > MAX_FILE_BYTES) return "";
    return readFileSync(cssPath, "utf8").replace(/<\/style/gi, "<\\/style");
  } catch {
    return "";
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
  const siteDir = resolveSitePath(slug);
  if (!siteDir) return null;

  const siteSrc = path.join(siteDir, "src");
  const entry = path.join(siteSrc, "app", "page.tsx");
  if (!isFile(entry)) return null;

  try {
    const context: RenderContext = { siteSrc, data, modules: new Map(), count: 0 };
    const pageModule = loadSiteModule(entry, context);
    const component = pageModule.default;

    if (typeof component !== "function") return null;

    let tree: unknown = (component as (props: Record<string, never>) => unknown)({});
    if (tree && typeof (tree as Promise<unknown>).then === "function") {
      tree = await tree;
    }

    const markup = renderToStaticMarkup(tree as React.ReactNode);
    const title = escapeHtml((data.business_name ?? data.store.name).trim());
    const css = readSiteCss(siteSrc);

    return `<!doctype html>
<html lang="fa" dir="rtl">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  <link rel="stylesheet" href="/site-assets/vazirmatn.css">
  <style>${css}</style>
</head>
<body>${markup}</body>
</html>`;
  } catch (error) {
    console.error(`[site-renderer] Could not render site "${slug}".`, error);
    return null;
  }
}
