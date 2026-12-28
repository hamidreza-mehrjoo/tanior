import type { ReactNode } from "react";

import type { SiteData } from "@/lib/site";
import { telHref, toPersianDigits } from "@/lib/format";
import { INSTAGRAM_HANDLE, INSTAGRAM_URL } from "@/lib/content";
import { ArrowLeft, Close, Instagram, MapPin, Menu, Phone } from "./Icons";

export type ActiveKey = "home" | "services" | "gallery" | "about" | "contact";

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
  const primaryPhone = contacts[0]?.phone_number ?? "";

  const links: { key: ActiveKey; label: string; num: string; href: string }[] = [
    { key: "home", label: "صفحه اصلی", num: "۰۱", href: homeHref },
    { key: "services", label: "خدمات", num: "۰۲", href: `${base}/services` },
    { key: "gallery", label: "گالری", num: "۰۳", href: `${base}/gallery` },
    { key: "about", label: "درباره ما", num: "۰۴", href: `${base}/about` },
    { key: "contact", label: "ارتباط با ما", num: "۰۵", href: `${base}/contact` },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[#f6f1ea] pb-[68px] font-[var(--font-vazirmatn)] text-[#1f1815] antialiased lg:pb-0">
      <input id="site-nav" type="checkbox" className="peer sr-only" aria-label="باز و بسته کردن منو" />

      <div className="bg-[#1f1815] text-[#e9dfd5]">
        <div className="mx-auto flex h-9 w-full max-w-7xl items-center justify-between gap-3 px-4 text-[11px] sm:px-6 lg:px-8">
          <p className="truncate">
            <span className="text-[#b9a99c]">رزرو نوبت:</span>{" "}
            {primaryPhone ? (
              <a
                href={telHref(primaryPhone)}
                dir="ltr"
                className="font-medium text-white transition-colors hover:text-[#d9a48f]"
              >
                {toPersianDigits(primaryPhone)}
              </a>
            ) : (
              <a href={`${base}/contact`} className="text-white">
                تماس با ما
              </a>
            )}
          </p>
          {address ? (
            <a
              href={`${base}/contact`}
              className="hidden max-w-[55%] truncate text-[#b9a99c] transition-colors hover:text-white sm:block"
            >
              {address}
            </a>
          ) : null}
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b border-[#e2d8cd] bg-[#f6f1ea]/95 backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:h-20 lg:px-8">
          <a href={homeHref} className="flex items-center gap-3">
            <img
              src={`${base}/images/logo.jpg`}
              alt={`لوگوی ${name}`}
              width={44}
              height={44}
              className="size-10 rounded-[4px] object-cover lg:size-11"
            />
            <span className="flex flex-col leading-none">
              <span className="text-base font-bold sm:text-lg">{name}</span>
              <span className="mt-1.5 text-[9px] tracking-[0.32em] text-[#8a7a6f]">BEAUTY SALON</span>
            </span>
          </a>

          <nav aria-label="منوی اصلی" className="hidden items-center gap-7 lg:flex">
            {links.map((link) => (
              <a
                key={link.key}
                href={link.href}
                aria-current={active === link.key ? "page" : undefined}
                className={
                  active === link.key
                    ? "border-b border-[#1f1815] pb-1 text-[13px] font-medium text-[#1f1815]"
                    : "pb-1 text-[13px] text-[#6f6058] transition-colors hover:text-[#1f1815]"
                }
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            {primaryPhone ? (
              <a
                href={telHref(primaryPhone)}
                className="hidden items-center gap-2 rounded-[3px] bg-[#1f1815] px-5 py-2.5 text-xs font-medium text-[#f6f1ea] transition-colors hover:bg-[#a8583f] lg:inline-flex"
              >
                <Phone className="size-3.5" />
                رزرو نوبت
              </a>
            ) : null}

            {primaryPhone ? (
              <a
                href={telHref(primaryPhone)}
                aria-label="تماس تلفنی"
                className="inline-flex size-10 items-center justify-center rounded-full border border-[#d8ccc0] text-[#1f1815] transition-colors hover:border-[#1f1815] lg:hidden"
              >
                <Phone className="size-4" />
              </a>
            ) : null}

            <label
              htmlFor="site-nav"
              aria-label="باز کردن منو"
              className="inline-flex size-10 cursor-pointer items-center justify-center rounded-full border border-[#d8ccc0] text-[#1f1815] transition-colors hover:border-[#1f1815] lg:hidden"
            >
              <Menu className="size-5" />
            </label>
          </div>
        </div>
      </header>

      <nav
        aria-label="منوی موبایل"
        className="fixed inset-0 z-50 hidden flex-col overflow-y-auto bg-[#f6f1ea] px-5 py-4 peer-checked:flex lg:hidden"
      >
        <div className="flex items-center justify-between">
          <span className="text-base font-bold">{name}</span>
          <label
            htmlFor="site-nav"
            aria-label="بستن منو"
            className="inline-flex size-10 cursor-pointer items-center justify-center rounded-full border border-[#d8ccc0] text-[#1f1815]"
          >
            <Close className="size-5" />
          </label>
        </div>

        <div className="mt-8 flex flex-1 flex-col">
          {links.map((link) => (
            <a
              key={link.key}
              href={link.href}
              aria-current={active === link.key ? "page" : undefined}
              className={
                active === link.key
                  ? "flex items-baseline justify-between border-b border-[#e2d8cd] py-4 text-2xl font-medium text-[#1f1815] sm:text-3xl"
                  : "flex items-baseline justify-between border-b border-[#e2d8cd] py-4 text-2xl font-medium text-[#6f6058] sm:text-3xl"
              }
            >
              {link.label}
              <span className="text-[11px] font-normal tracking-widest text-[#a8583f]">
                {link.num}
              </span>
            </a>
          ))}
        </div>

        <div className="mt-8 space-y-3 border-t border-[#e2d8cd] pt-6">
          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-xs text-[#6f6058] transition-colors hover:text-[#a8583f]"
          >
            <Instagram className="size-4 text-[#a8583f]" />
            صفحه اینستاگرام سالن {INSTAGRAM_HANDLE}
          </a>
          {address ? (
            <p className="flex items-start gap-2 text-xs leading-6 text-[#6f6058]">
              <MapPin className="mt-0.5 size-4 shrink-0 text-[#a8583f]" />
              <span>{address}</span>
            </p>
          ) : null}
          {primaryPhone ? (
            <a
              href={telHref(primaryPhone)}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-[3px] bg-[#1f1815] text-sm font-medium text-[#f6f1ea]"
            >
              <Phone className="size-4" />
              <span dir="ltr">{toPersianDigits(primaryPhone)}</span>
            </a>
          ) : null}
        </div>
      </nav>

      <main className="flex-1">{children}</main>

      <footer className="bg-[#1f1815] text-[#e9dfd5]">
        <div className="mx-auto w-full max-w-7xl px-4 pt-14 pb-10 sm:px-6 lg:px-8 lg:pt-20">
          <div className="flex flex-col gap-6 border-b border-white/10 pb-10 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-[11px] text-[#b9a99c]">هماهنگی نوبت</p>
              <h2 className="mt-3 max-w-xl text-2xl font-medium leading-[1.5] sm:text-3xl lg:text-4xl">
                نوبت شما در {name} آماده است
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {primaryPhone ? (
                <a
                  href={telHref(primaryPhone)}
                  className="inline-flex h-12 items-center gap-2.5 rounded-[3px] bg-[#f6f1ea] px-5 text-sm font-medium text-[#1f1815] transition-colors hover:bg-[#d9a48f]"
                >
                  <Phone className="size-4" />
                  <span dir="ltr">{toPersianDigits(primaryPhone)}</span>
                </a>
              ) : null}
              <a
                href={`${base}/contact`}
                className="inline-flex h-12 items-center gap-2 rounded-[3px] border border-white/25 px-5 text-sm text-[#e9dfd5] transition-colors hover:border-[#d9a48f] hover:text-white"
              >
                ارتباط با ما
                <ArrowLeft className="size-4" />
              </a>
            </div>
          </div>

          <div className="grid gap-10 py-10 md:grid-cols-2 lg:grid-cols-4">
            <div className="lg:col-span-2">
              <div className="flex items-center gap-3">
                <img
                  src={`${base}/images/logo.jpg`}
                  alt={`لوگوی ${name}`}
                  width={40}
                  height={40}
                  loading="lazy"
                  className="size-10 rounded-[4px] object-cover"
                />
                <div>
                  <p className="text-sm font-bold text-white">{name}</p>
                  {activity ? <p className="mt-1 text-[11px] text-[#b9a99c]">{activity}</p> : null}
                </div>
              </div>
              <p className="mt-5 max-w-sm text-xs leading-7 text-[#b9a99c]">
                خدمات تخصصی مو، میکاپ، ناخن و مراقبت از پوست برای بانوان؛ با مشاوره، کیفیت و
                حوصله. برای هماهنگی نوبت با ما تماس بگیرید.
              </p>
            </div>

            <div>
              <h3 className="text-[11px] tracking-[0.2em] text-[#8f8075]">صفحه‌ها</h3>
              <ul className="mt-4 space-y-2.5 text-xs">
                {links.map((link) => (
                  <li key={link.key}>
                    <a href={link.href} className="text-[#e9dfd5] transition-colors hover:text-[#d9a48f]">
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-[11px] tracking-[0.2em] text-[#8f8075]">تماس</h3>
              <ul className="mt-4 space-y-3 text-xs leading-6">
                {address ? (
                  <li className="flex items-start gap-2">
                    <MapPin className="mt-1 size-3.5 shrink-0 text-[#d9a48f]" />
                    <span className="text-[#b9a99c]">{address}</span>
                  </li>
                ) : null}
                <li>
                  <a
                    href={INSTAGRAM_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    dir="ltr"
                    className="inline-flex items-center gap-2 text-[#e9dfd5] transition-colors hover:text-[#d9a48f]"
                  >
                    <Instagram className="size-3.5 shrink-0 text-[#d9a48f]" />
                    {INSTAGRAM_HANDLE}
                  </a>
                </li>
                {contacts.map((contact, index) => (
                  <li key={`${contact.phone_number}-${index}`} className="flex items-start gap-2">
                    <Phone className="mt-1 size-3.5 shrink-0 text-[#d9a48f]" />
                    <span>
                      {contact.title ? (
                        <span className="block text-[#8f8075]">{contact.title}</span>
                      ) : null}
                      <a
                        href={telHref(contact.phone_number)}
                        dir="ltr"
                        className="text-[#e9dfd5] transition-colors hover:text-white"
                      >
                        {toPersianDigits(contact.phone_number)}
                      </a>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="flex flex-col items-start justify-between gap-2 border-t border-white/10 pt-6 text-[11px] text-[#8f8075] sm:flex-row sm:items-center">
            <p>© {name} — همه حقوق محفوظ است.</p>
            <p>سالن زیبایی زنانه • با هماهنگی قبلی</p>
          </div>
        </div>
      </footer>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#e2d8cd] bg-[#f6f1ea]/95 px-3 py-2.5 backdrop-blur lg:hidden">
        <div className="grid grid-cols-2 gap-2">
          {primaryPhone ? (
            <a
              href={telHref(primaryPhone)}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-[3px] bg-[#1f1815] text-xs font-medium text-[#f6f1ea]"
            >
              <Phone className="size-4" />
              تماس و رزرو نوبت
            </a>
          ) : null}
          <a
            href={`${base}/contact`}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-[3px] border border-[#1f1815] text-xs font-medium text-[#1f1815]"
          >
            <MapPin className="size-4" />
            آدرس و مسیر
          </a>
        </div>
      </div>
    </div>
  );
}
