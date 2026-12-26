import type { PublicSiteData } from "./site-data";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function text(value: string | null | undefined): string {
  return typeof value === "string" ? value.trim() : "";
}

/**
 * Replaces {{placeholders}} inside websites/<slug>/index.html with the current
 * database values. HTML is always escaped so stored text cannot inject markup.
 */
export function renderSiteTemplate(html: string, data: PublicSiteData | null): string {
  const businessName = text(data?.business_name);
  const contacts = (data?.contacts ?? [])
    .filter((contact) => text(contact.phone_number) !== "")
    .map((contact) => {
      const title = text(contact.title);
      const phone = escapeHtml(text(contact.phone_number));
      const prefix = title !== "" ? `${escapeHtml(title)}: ` : "";
      return `<p>${prefix}<span dir="ltr">${phone}</span></p>`;
    })
    .join("");

  const description = escapeHtml(text(data?.description)).replace(/\r?\n/g, "<br>");

  const replacements: Record<string, string> = {
    business_name: escapeHtml(businessName),
    site_name: escapeHtml(businessName),
    business_activity: escapeHtml(text(data?.business_activity)),
    business_address: escapeHtml(text(data?.business_address)),
    description,
    contacts,
  };

  return html.replace(/\{\{\s*([a-z_]+)\s*\}\}/g, (match, key: string) =>
    key in replacements ? replacements[key] : match,
  );
}

/** Preview page for a site that has a Next.js project but no index.html yet. */
const DEFAULT_SITE_TEMPLATE = `<!doctype html>
<html lang="fa" dir="rtl">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex">
  <title>{{business_name}}</title>
  <link rel="stylesheet" href="/site-assets/vazirmatn.css">
  <script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>
</head>
<body class="min-h-screen bg-[#fbf8f2] font-[var(--font-vazirmatn)] text-[#1c1917]">
  <header class="border-b border-[#e9dfcc] px-5 py-4 text-center font-bold">{{business_name}}</header>
  <main class="mx-auto w-full max-w-[760px] px-5 py-12">
    <section class="rounded-3xl border border-[#eadfc9] bg-gradient-to-br from-[#fffaf0] to-[#f2e6cf] px-6 py-12 text-center">
      <h1 class="mb-3 text-[26px] font-bold">سایت در حال توسعه می باشد</h1>
      <p class="text-sm leading-8 text-[#57534e]">وب‌سایت «{{business_name}}» به‌زودی آماده می‌شود. لطفاً بعداً دوباره سر بزنید.</p>
    </section>
    <section class="mt-6 grid gap-3 sm:grid-cols-2">
      <div class="rounded-2xl border border-[#eadfc9] bg-white p-4"><span class="mb-1.5 block text-xs text-[#8a7a5c]">زمینه فعالیت</span><strong class="text-sm leading-7">{{business_activity}}</strong></div>
      <div class="rounded-2xl border border-[#eadfc9] bg-white p-4"><span class="mb-1.5 block text-xs text-[#8a7a5c]">آدرس</span><strong class="text-sm leading-7">{{business_address}}</strong></div>
      <div class="rounded-2xl border border-[#eadfc9] bg-white p-4 sm:col-span-2"><span class="mb-1.5 block text-xs text-[#8a7a5c]">شماره‌های تماس</span><div class="space-y-1 text-sm leading-7">{{contacts}}</div></div>
    </section>
  </main>
  <footer class="border-t border-[#e9dfcc] bg-[#fffdf9] px-5 py-5 text-center text-xs text-[#78716c]">© {{business_name}}</footer>
</body>
</html>`;

export function renderDefaultSite(data: PublicSiteData): string {
  return renderSiteTemplate(DEFAULT_SITE_TEMPLATE, data);
}
