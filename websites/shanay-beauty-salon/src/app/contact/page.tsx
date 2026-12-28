import { getSiteData } from "@/lib/site";
import { SiteShell } from "@/components/SiteShell";
import { ArrowLeft, ArrowUpLeft, Clock, Instagram, MapPin, Phone, Scissors } from "@/components/Icons";
import { INSTAGRAM_HANDLE, INSTAGRAM_URL, RELATED_INSTAGRAM } from "@/lib/content";
import { telHref, toPersianDigits } from "@/lib/format";

export const dynamic = "force-dynamic";

/** Google Maps location of the salon. */
const SALON_MAP_URL = "https://maps.app.goo.gl/a6jMk8GfT2P7Nzzo7";

export default async function ContactPage() {
  const site = await getSiteData();

  if (!site) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f6f1ea] px-5 py-12 font-[var(--font-vazirmatn)] text-[#1f1815]">
        <section className="w-full max-w-[760px] border border-[#e2d8cd] bg-[#fbf8f4] px-6 py-12 text-center">
          <h1 className="mb-3 text-2xl font-bold">سایت در حال توسعه می باشد</h1>
          <p className="text-sm leading-8 text-[#7b6c63]">
            اطلاعات این وب‌سایت به‌زودی نمایش داده می‌شود.
          </p>
        </section>
      </main>
    );
  }

  const name = (site.business_name ?? site.store.name).trim();
  const activity = site.business_activity?.trim() ?? "";
  const address = site.business_address?.trim() ?? "";
  const base = site.base_path ?? "";
  const contacts = (site.contacts ?? []).filter((contact) => contact.phone_number.trim() !== "");
  const mapUrl = SALON_MAP_URL;

  return (
    <SiteShell site={site} active="contact">
      <section className="relative overflow-hidden bg-[#1f1815] text-white">
        <img
          src={`${base}/images/hero-hair.jpg`}
          alt=""
          aria-hidden="true"
          width={1280}
          height={720}
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 size-full object-cover opacity-30"
        />
        <div
          className="absolute inset-0 bg-gradient-to-l from-[#1a120e]/85 via-[#1a120e]/60 to-[#1a120e]/35"
          aria-hidden="true"
        />
        <div className="relative mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <p className="flex items-center gap-3 text-[11px] text-[#e6d6c8] sm:text-xs">
            <span className="h-px w-10 bg-[#d9a48f]" aria-hidden="true" />
            در خدمت شما هستیم
          </p>
          <h1 className="mt-4 max-w-3xl text-3xl font-medium leading-[1.35] sm:text-4xl lg:text-5xl">
            ارتباط با {name}
          </h1>
          <p className="mt-5 max-w-xl text-xs leading-7 text-[#e6d6c8] sm:text-sm sm:leading-8">
            برای هماهنگی نوبت، پرسش درباره خدمات یا مسیریابی به سالن، از راه‌های زیر با ما در ارتباط
            باشید.
          </p>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            {address ? (
              <div className="border-b border-[#e2d8cd] pb-8">
                <p className="flex items-center gap-2 text-[11px] text-[#a8583f]">
                  <MapPin className="size-4" />
                  آدرس سالن
                </p>
                <p className="mt-3 max-w-2xl text-lg font-medium leading-[1.9] sm:text-2xl sm:leading-[1.8]">
                  {address}
                </p>
                {mapUrl ? (
                  <a
                    href={mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-5 inline-flex h-11 items-center gap-2 rounded-[3px] bg-[#1f1815] px-5 text-xs font-medium text-[#f6f1ea] transition-colors hover:bg-[#a8583f] sm:text-sm"
                  >
                    مسیریابی روی نقشه گوگل
                    <ArrowUpLeft className="size-3.5" />
                  </a>
                ) : null}
              </div>
            ) : null}

            <div className="border-b border-[#e2d8cd] py-8">
              <p className="flex items-center gap-2 text-[11px] text-[#a8583f]">
                <Phone className="size-4" />
                شماره‌های تماس
              </p>
              {contacts.length === 0 ? (
                <p className="mt-3 text-sm text-[#6f6058]">شماره تماسی ثبت نشده است.</p>
              ) : (
                <ul className="mt-4 space-y-4">
                  {contacts.map((contact, index) => (
                    <li
                      key={`${contact.phone_number}-${index}`}
                      className="flex flex-wrap items-baseline justify-between gap-2 sm:max-w-lg"
                    >
                      <span className="text-xs text-[#7b6c63] sm:text-sm">
                        {contact.title || `شماره تماس ${toPersianDigits(index + 1)}`}
                      </span>
                      <a
                        href={telHref(contact.phone_number)}
                        dir="ltr"
                        className="text-lg font-medium text-[#1f1815] transition-colors hover:text-[#a8583f] sm:text-xl"
                      >
                        {toPersianDigits(contact.phone_number)}
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="border-b border-[#e2d8cd] py-8">
              <p className="flex items-center gap-2 text-[11px] text-[#a8583f]">
                <Instagram className="size-4" />
                اینستاگرام سالن
              </p>
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                dir="ltr"
                className="mt-3 inline-flex items-center gap-2 text-lg font-medium text-[#1f1815] transition-colors hover:text-[#a8583f] sm:text-xl"
              >
                {INSTAGRAM_HANDLE}
                <ArrowUpLeft className="size-4" />
              </a>
              <p className="mt-3 max-w-xl text-xs leading-7 text-[#6f6058]">
                نمونه کارها و خدمات سالن در پیج اینستاگرام منتشر می‌شود. پیج‌های تخصصی:{" "}
                {RELATED_INSTAGRAM.map((item, index) => (
                  <span key={item.handle}>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      dir="ltr"
                      className="font-medium text-[#1f1815] underline decoration-[#a8583f] decoration-1 underline-offset-4 hover:text-[#a8583f]"
                    >
                      {item.handle}
                    </a>{" "}
                    ({item.label}){index < RELATED_INSTAGRAM.length - 1 ? " و " : ""}
                  </span>
                ))}
              </p>
            </div>

            <div className="py-8">
              <p className="flex items-center gap-2 text-[11px] text-[#a8583f]">
                <Clock className="size-4" />
                نوبت‌دهی و مراجعه
              </p>
              <p className="mt-3 max-w-2xl text-sm leading-8 text-[#6f6058]">
                خدمات {name} با هماهنگی قبلی ارائه می‌شود. برای انتخاب زمان مناسب و جلوگیری از
                انتظار، لطفاً پیش از مراجعه تماس بگیرید.
              </p>
              <a
                href={`${base}/services`}
                className="mt-4 inline-flex items-center gap-2 text-xs font-medium text-[#1f1815] underline decoration-[#a8583f] decoration-1 underline-offset-8 transition-colors hover:text-[#a8583f] sm:text-sm"
              >
                مشاهده خدمات سالن
                <ArrowLeft className="size-3.5" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            <figure className="overflow-hidden bg-[#eae2d8]">
              <img
                src={`${base}/images/hero-salon.jpg`}
                alt={`فضای داخلی ${name}`}
                width={1280}
                height={692}
                loading="lazy"
                decoding="async"
                className="aspect-[4/3] w-full object-cover lg:aspect-[4/5]"
              />
            </figure>
            <figcaption className="mt-3 flex items-center gap-2 text-[11px] text-[#7b6c63]">
              <Scissors className="size-3.5 text-[#a8583f]" />
              {name}
              {activity ? ` — ${activity}` : ""}
            </figcaption>
          </div>
        </div>

        {site.map_embed_url ? (
          <div className="mt-12 border-t border-[#e2d8cd] pt-8">
            <h2 className="flex items-center gap-2 text-base font-medium sm:text-lg">
              <MapPin className="size-4 text-[#a8583f]" />
              موقعیت {name} روی نقشه
            </h2>
            <div className="mt-4 overflow-hidden bg-[#eae2d8]">
              <iframe
                src={site.map_embed_url}
                title={`موقعیت ${name} روی نقشه`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
                className="h-[320px] w-full border-0 sm:h-[420px]"
              />
            </div>
          </div>
        ) : null}
      </section>
    </SiteShell>
  );
}
