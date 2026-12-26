import type { ReactNode } from "react";

import type { SiteData } from "@/lib/site";
import { telHref, toPersianDigits } from "@/lib/format";
import { Gem, MapPin, Phone } from "./Icons";

type ActiveKey = "home" | "products" | "contact";

export function SiteShell({
  site,
  active,
  children,
}: {
  site: SiteData;
  active: ActiveKey;
  children: ReactNode;
}) {
  const name = (site.business_name ?? site.store.name).trim();
  const activity = site.business_activity?.trim() ?? "";
  const address = site.business_address?.trim() ?? "";
  const base = site.base_path ?? "";
  const homeHref = base === "" ? "/" : base;
  const contacts = (site.contacts ?? []).filter((contact) => contact.phone_number.trim() !== "");

  const links: { key: ActiveKey; label: string; href: string }[] = [
    { key: "home", label: "صفحه اصلی", href: homeHref },
    { key: "products", label: "محصولات", href: `${base}/products` },
    { key: "contact", label: "ارتباط با ما", href: `${base}/contact` },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[#fbf8f2] text-[#1c1917]">
      <header className="sticky top-0 z-40 border-b border-[#d9c08a] bg-[#fbf8f2]/92 shadow-[0_12px_32px_-24px_rgba(166,124,28,0.75)] backdrop-blur">
        <div className="relative mx-auto w-full max-w-6xl px-4 py-3.5 sm:px-8">
          <input
            id="site-mobile-menu"
            type="checkbox"
            className="peer sr-only"
            aria-label="باز و بسته کردن منوی موبایل"
          />

          <div className="flex items-center justify-between gap-3 lg:grid lg:grid-cols-[1fr_auto_1fr]">
            <a href={homeHref} className="flex items-center gap-3 lg:justify-self-start">
              <span className="grid size-10 place-items-center rounded-full bg-gradient-to-br from-[#e0b455] via-[#c99a35] to-[#8a6417] text-white shadow-[0_12px_26px_-10px_rgba(166,124,28,0.95)] ring-2 ring-[#f1e2bd]">
                <Gem className="size-5" />
              </span>
              <span className="flex flex-col leading-none">
                <span className="text-base font-bold text-[#1c1917] sm:text-lg">{name}</span>
                <span className="mt-1 text-[0.65rem] tracking-[0.22em] text-[#9a7b3a]">GOLD GALLERY</span>
              </span>
            </a>

            <nav
              aria-label="منوی فروشگاه"
              className="hidden items-center gap-1 rounded-full border border-[#d9c08a] bg-white/80 p-1 text-xs shadow-[0_10px_24px_-20px_rgba(166,124,28,0.7)] sm:text-sm lg:flex lg:justify-self-center"
            >
              {links.map((link) => (
                <a
                  key={link.key}
                  href={link.href}
                  aria-current={active === link.key ? "page" : undefined}
                  className={
                    active === link.key
                      ? "rounded-full bg-gradient-to-l from-[#c9962f] to-[#8a6417] px-3.5 py-2 font-medium text-white shadow-[0_12px_24px_-12px_rgba(138,100,23,0.95)] sm:px-4"
                      : "rounded-full px-3.5 py-2 text-[#57534e] transition-colors hover:bg-[#e8f3ee] hover:text-[#0b3d31] sm:px-4"
                  }
                >
                  {link.label}
                </a>
              ))}
            </nav>

            <div className="flex items-center gap-2 sm:gap-3 lg:justify-self-end">
              {contacts.length > 0 ? (
                <a
                  href={telHref(contacts[0].phone_number)}
                  className="hidden items-center gap-2 rounded-full border border-[#d9c08a] bg-white px-4 py-2 text-xs font-medium text-[#8a6a2a] shadow-[0_10px_24px_-18px_rgba(200,175,130,0.55)] transition-colors hover:border-[#0f6b52] hover:text-[#0b3d31] lg:inline-flex"
                >
                  <Phone className="size-4" />
                  <span dir="ltr">{toPersianDigits(contacts[0].phone_number)}</span>
                </a>
              ) : null}

              <label
                htmlFor="site-mobile-menu"
                aria-label="منوی موبایل"
                className="inline-flex size-10 cursor-pointer items-center justify-center rounded-xl border border-[#d9c08a] bg-white text-[#8a6417] shadow-[0_10px_24px_-16px_rgba(166,124,28,0.8)] transition-colors hover:border-[#0f6b52] hover:text-[#0b3d31] lg:hidden"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  aria-hidden="true"
                  className="size-5"
                >
                  <path d="M4 6h16" />
                  <path d="M4 12h16" />
                  <path d="M4 18h16" />
                </svg>
              </label>
            </div>
          </div>

          <nav
            aria-label="منوی موبایل"
            className="absolute inset-x-4 top-full z-50 mt-2 hidden overflow-hidden rounded-2xl border border-[#d9c08a] bg-white p-2 shadow-[0_22px_50px_-20px_rgba(200,175,130,0.55)] peer-checked:block sm:inset-x-8 lg:hidden"
          >
            {links.map((link) => (
              <a
                key={link.key}
                href={link.href}
                aria-current={active === link.key ? "page" : undefined}
                className={
                  active === link.key
                    ? "flex items-center justify-between rounded-xl bg-gradient-to-l from-[#c9962f] to-[#8a6417] px-4 py-3 text-sm font-medium text-white shadow-[0_12px_24px_-12px_rgba(138,100,23,0.95)]"
                    : "flex items-center justify-between rounded-xl px-4 py-3 text-sm text-[#57534e] transition-colors hover:bg-[#e8f3ee] hover:text-[#0b3d31]"
                }
              >
                {link.label}
              </a>
            ))}
          </nav>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t-2 border-[#c9a75f]/60 bg-gradient-to-b from-[#0d4436] via-[#0a392e] to-[#072a22] text-[#e7ddc8] shadow-[0_-20px_50px_-32px_rgba(200,175,130,0.75)]">
        <div className="mx-auto grid w-full max-w-6xl gap-10 px-5 py-12 sm:px-8 md:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-full bg-gradient-to-br from-[#e0b455] via-[#c99a35] to-[#8a6417] text-white shadow-[0_12px_26px_-12px_rgba(0,0,0,0.7)] ring-2 ring-[#e8c97a]/40">
                <Gem className="size-5" />
              </span>
              <div>
                <p className="text-base font-bold text-white">{name}</p>
                {activity ? <p className="mt-1 text-xs text-[#e8c97a]">{activity}</p> : null}
              </div>
            </div>
            <p className="mt-5 max-w-md text-xs leading-7 text-[#c9d7cd]">
              سایت معرفی طلا و جواهری افتخاری؛ محصولات طلا و جواهر را در بخش محصولات ببینید و برای خرید و
              بازدید به طلا و جواهری افتخاری مراجعه حضوری کنید.
            </p>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-[#e8c97a]">لینک‌های سایت</h2>
            <ul className="mt-4 space-y-2.5 text-xs">
              {links.map((link) => (
                <li key={link.key}>
                  <a href={link.href} className="text-[#c9d7cd] transition-colors hover:text-[#e8c97a]">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-[#e8c97a]">اطلاعات تماس</h2>
            <ul className="mt-4 space-y-3 text-xs leading-6">
              {address ? (
                <li className="flex items-start gap-2">
                  <MapPin className="mt-1 size-3.5 shrink-0 text-[#e8c97a]" />
                  <span className="text-[#c9d7cd]">{address}</span>
                </li>
              ) : null}
              {contacts.map((contact, index) => (
                <li key={`${contact.phone_number}-${index}`} className="flex items-start gap-2">
                  <Phone className="mt-1 size-3.5 shrink-0 text-[#e8c97a]" />
                  <span>
                    {contact.title ? <span className="block text-[#9fb8aa]">{contact.title}</span> : null}
                    <a href={telHref(contact.phone_number)} dir="ltr" className="text-[#e7ddc8] transition-colors hover:text-[#e8c97a]">
                      {toPersianDigits(contact.phone_number)}
                    </a>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-[#c9a75f]/25">
          <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-2 px-5 py-5 text-[0.7rem] text-[#9fb8aa] sm:flex-row sm:px-8">
            <p>© {name} — همه حقوق محفوظ است.</p>
            <p>مراجعه حضوری • بدون فروش اینترنتی</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
