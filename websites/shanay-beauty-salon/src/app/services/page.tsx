import { getSiteData } from "@/lib/site";
import { SiteShell } from "@/components/SiteShell";
import { SERVICES, STEPS } from "@/lib/content";
import { ArrowLeft, ArrowUpLeft, MapPin, Phone } from "@/components/Icons";
import { telHref, toPersianDigits } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function ServicesPage() {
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
  const activity = site.business_activity?.trim() ?? "سالن زیبایی زنانه";
  const address = site.business_address?.trim() ?? "";
  const base = site.base_path ?? "";
  const contacts = (site.contacts ?? []).filter((contact) => contact.phone_number.trim() !== "");
  const primaryPhone = contacts[0]?.phone_number ?? "";

  return (
    <SiteShell site={site} active="services">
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
            {activity}
          </p>
          <h1 className="mt-4 max-w-3xl text-3xl font-medium leading-[1.35] sm:text-4xl lg:text-5xl">
            خدمات {name}
          </h1>
          <p className="mt-5 max-w-xl text-xs leading-7 text-[#e6d6c8] sm:text-sm sm:leading-8">
            از رنگ و مدل مو تا میکاپ، ناخن و مراقبت از پوست؛ هر آنچه برای زیبایی و آرامش نیاز دارید
            در یک مجموعه. برای اطلاع از جزئیات و هماهنگی نوبت با ما تماس بگیرید.
          </p>
          {address ? (
            <p className="mt-6 flex items-start gap-2 text-[11px] leading-6 text-[#d9c9bc] sm:text-xs">
              <MapPin className="mt-0.5 size-3.5 shrink-0 text-[#d9a48f]" />
              <span>{address}</span>
            </p>
          ) : null}
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="border-t border-[#e2d8cd]">
          {SERVICES.map((service, index) => (
            <article
              key={service.key}
              className="grid items-center gap-6 border-b border-[#e2d8cd] py-9 sm:gap-8 sm:py-12 lg:grid-cols-12 lg:gap-12"
            >
              <div
                className={
                  index % 2 === 1 ? "lg:order-last lg:col-span-5" : "lg:col-span-5"
                }
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#eae2d8]">
                  <img
                    src={`${base}/images/${service.image}`}
                    alt={`${service.title} در ${name}`}
                    width={900}
                    height={1125}
                    loading="lazy"
                    decoding="async"
                    className="size-full object-cover"
                  />
                </div>
              </div>

              <div className="lg:col-span-7">
                <span className="text-[11px] text-[#a8583f]">
                  {toPersianDigits(String(index + 1).padStart(2, "0"))}
                </span>
                <h2 className="mt-2 text-2xl font-medium sm:text-3xl">{service.title}</h2>
                <p className="mt-3 max-w-2xl text-sm leading-8 text-[#6f6058]">{service.text}</p>
                {primaryPhone ? (
                  <a
                    href={telHref(primaryPhone)}
                    className="mt-5 inline-flex items-center gap-2 text-xs font-medium text-[#1f1815] underline decoration-[#a8583f] decoration-1 underline-offset-8 transition-colors hover:text-[#a8583f] sm:text-sm"
                  >
                    هماهنگی نوبت این خدمت
                    <ArrowUpLeft className="size-3.5" />
                  </a>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="border-t border-[#e2d8cd] bg-[#fbf8f4]">
        <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <p className="flex items-center gap-3 text-[11px] text-[#a8583f]">
            <span className="h-px w-8 bg-[#a8583f]" aria-hidden="true" />
            مسیر رزرو نوبت
          </p>
          <h2 className="mt-3 max-w-xl text-2xl font-medium leading-[1.5] sm:text-3xl lg:text-4xl">
            مطمئن نیستید کدام خدمت مناسب شماست؟
          </h2>
          <p className="mt-4 max-w-2xl text-sm leading-8 text-[#6f6058]">
            کارشناسان {name} پیش از شروع کار با شما گفت‌وگو می‌کنند و با توجه به فرم چهره، جنس مو و
            پوست و سلیقه‌تان، بهترین گزینه را پیشنهاد می‌دهند.
          </p>

          <div className="mt-10 grid gap-8 sm:grid-cols-3 sm:gap-6">
            {STEPS.map((step) => (
              <div key={step.title} className="border-t border-[#1f1815] pt-5">
                <span className="text-3xl font-normal text-[#a8583f] sm:text-4xl">{step.number}</span>
                <h3 className="mt-3 text-lg font-medium sm:text-xl">{step.title}</h3>
                <p className="mt-2 text-xs leading-7 text-[#7b6c63] sm:text-sm">{step.text}</p>
              </div>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-3">
            {primaryPhone ? (
              <a
                href={telHref(primaryPhone)}
                className="inline-flex h-12 items-center gap-2.5 rounded-[3px] bg-[#1f1815] px-6 text-sm font-medium text-[#f6f1ea] transition-colors hover:bg-[#a8583f]"
              >
                <Phone className="size-4" />
                <span dir="ltr">{toPersianDigits(primaryPhone)}</span>
              </a>
            ) : null}
            <a
              href={`${base}/contact`}
              className="inline-flex h-12 items-center gap-2 rounded-[3px] border border-[#1f1815] px-6 text-sm text-[#1f1815] transition-colors hover:bg-[#1f1815] hover:text-[#f6f1ea]"
            >
              ارتباط با ما
              <ArrowLeft className="size-4" />
            </a>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
