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
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; min-height: 100vh; background: #fbf8f2; color: #1c1917; font-family: var(--font-vazirmatn, "Vazirmatn", Tahoma, "Segoe UI", sans-serif); }
    header { border-bottom: 1px solid #e9dfcc; padding: 16px 20px; text-align: center; font-weight: bold; }
    main { width: 100%; max-width: 760px; margin: 0 auto; padding: 48px 20px; }
    .hero { border: 1px solid #eadfc9; border-radius: 24px; padding: 48px 24px; text-align: center; background: linear-gradient(200deg, #fffaf0, #f2e6cf); }
    .hero h1 { margin: 0 0 12px; font-size: 26px; }
    .hero p { margin: 0; color: #57534e; line-height: 2; font-size: 14px; }
    .details { display: grid; gap: 12px; grid-template-columns: 1fr; margin-top: 24px; }
    .card { background: #fff; border: 1px solid #eadfc9; border-radius: 16px; padding: 16px; }
    .card.wide { grid-column: 1 / -1; }
    .label { display: block; margin-bottom: 6px; color: #8a7a5c; font-size: 12px; }
    .card p { margin: 0; line-height: 1.9; font-size: 14px; }
    .contacts p + p { margin-top: 4px; }
    footer { border-top: 1px solid #e9dfcc; background: #fffdf9; padding: 20px; text-align: center; color: #78716c; font-size: 12px; }
    @media (min-width: 640px) { .details { grid-template-columns: 1fr 1fr; } }
  </style>
</head>
<body>
  <header>{{business_name}}</header>
  <main>
    <section class="hero">
      <h1>سایت در حال توسعه می باشد</h1>
      <p>وب‌سایت «{{business_name}}» به‌زودی آماده می‌شود. لطفاً بعداً دوباره سر بزنید.</p>
    </section>
    <section class="details">
      <div class="card"><span class="label">زمینه فعالیت</span><strong>{{business_activity}}</strong></div>
      <div class="card"><span class="label">آدرس</span><strong>{{business_address}}</strong></div>
      <div class="card"><span class="label">شماره‌های تماس</span><div class="contacts">{{contacts}}</div></div>
      <div class="card wide"><span class="label">توضیحات</span><p>{{description}}</p></div>
    </section>
  </main>
  <footer>© {{business_name}}</footer>
</body>
</html>`;

export function renderDefaultSite(data: PublicSiteData): string {
  return renderSiteTemplate(DEFAULT_SITE_TEMPLATE, data);
}
