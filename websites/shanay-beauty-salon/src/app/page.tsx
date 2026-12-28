import { getSiteData } from "@/lib/site";
import { SiteShell } from "@/components/SiteShell";
import { FAQ, GALLERY, INSTAGRAM_HANDLE, INSTAGRAM_URL, SERVICES, STEPS } from "@/lib/content";
import {
  ArrowDown,
  ArrowUpLeft,
  Check,
  Instagram,
  MapPin,
  Phone,
  Plus,
} from "@/components/Icons";
import { telHref, toPersianDigits } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function HomePage() {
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

  const disciplines = ["رنگ و لایت مو", "میکاپ", "کراتین", "کاشت ناخن", "لیفت مژه و ابرو", "اکستنشن مژه"];
  const previewGallery = GALLERY;

  return (
    <SiteShell site={site} active="home">
      <section className="relative flex min-h-[560px] items-end overflow-hidden bg-[#1f1815] sm:min-h-[620px] lg:h-[86svh] lg:max-h-[820px]">
        <img
          src={`${base}/images/hero-hair.jpg`}
          alt={`نمونه کار لایت و رنگ مو در ${name}`}
          width={1280}
          height={720}
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 size-full object-cover"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#1a120e]/95 via-[#1a120e]/55 to-[#1a120e]/20"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-l from-[#1a120e]/60 via-transparent to-transparent"
          aria-hidden="true"
        />

        <div className="relative mx-auto w-full max-w-7xl px-4 pb-10 sm:px-6 sm:pb-14 lg:px-8 lg:pb-16">
          <p className="flex items-center gap-3 text-[11px] text-[#e6d6c8] sm:text-xs">
            <span className="h-px w-10 bg-[#d9a48f]" aria-hidden="true" />
            {activity}
          </p>

          <h1 className="mt-4 max-w-3xl text-4xl font-medium leading-[1.3] text-white sm:text-5xl sm:leading-[1.25] lg:text-7xl">
            {name}
            <span className="mt-3 block text-lg font-normal text-[#e6cfc1] sm:text-xl lg:text-2xl">
              زیبایی شما، با نگاهی تازه
            </span>
          </h1>

          <p className="mt-5 max-w-xl text-xs leading-7 text-[#e6d6c8] sm:text-sm sm:leading-8">
            رنگ و مدل مو، میکاپ، ناخن و مراقبت از پوست؛ خدمات تخصصی بانوان با مشاوره، کیفیت و
            حوصله در محیطی آرام.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            {primaryPhone ? (
              <a
                href={telHref(primaryPhone)}
                className="inline-flex h-12 items-center gap-2.5 rounded-[3px] bg-[#f6f1ea] px-6 text-sm font-medium text-[#1f1815] transition-colors hover:bg-[#d9a48f]"
              >
                <Phone className="size-4" />
                رزرو نوبت
              </a>
            ) : null}
            <a
              href={`${base}/services`}
              className="inline-flex h-12 items-center gap-2 rounded-[3px] border border-white/40 px-6 text-sm text-white transition-colors hover:border-white hover:bg-white/10"
            >
              مشاهده خدمات
            </a>
          </div>

          <div className="mt-8 flex items-end justify-between gap-4 border-t border-white/15 pt-5">
            {address ? (
              <p className="flex max-w-2xl items-start gap-2 text-[11px] leading-6 text-[#d9c9bc] sm:text-xs">
                <MapPin className="mt-0.5 size-3.5 shrink-0 text-[#d9a48f]" />
                <span>{address}</span>
              </p>
            ) : (
              <span />
            )}
            <a
              href="#services-preview"
              aria-label="رفتن به بخش خدمات"
              className="hidden shrink-0 items-center justify-center rounded-full border border-white/30 p-3 text-white transition-colors hover:border-white sm:inline-flex"
            >
              <ArrowDown className="size-4" />
            </a>
          </div>
        </div>
      </section>

      <div className="border-b border-[#e2d8cd] bg-[#1f1815] text-[#e9dfd5]">
        <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-center gap-x-6 gap-y-2 px-4 py-4 text-[11px] sm:justify-between sm:gap-x-4 sm:px-6 sm:text-xs lg:px-8">
          {disciplines.map((item, index) => (
            <span key={item} className="flex items-center gap-6 sm:gap-4">
              {index > 0 ? (
                <span className="size-1 rounded-full bg-[#a8583f]" aria-hidden="true" />
              ) : null}
              {item}
            </span>
          ))}
        </div>
      </div>

      <section className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-4">
            <p className="flex items-center gap-3 text-[11px] text-[#a8583f]">
              <span className="h-px w-8 bg-[#a8583f]" aria-hidden="true" />
              درباره {name}
            </p>
          </div>
          <div className="lg:col-span-8">
            <h2 className="text-2xl font-medium leading-[1.6] sm:text-3xl lg:text-4xl lg:leading-[1.55]">
              هر مراجعه در {name} یک تجربه آرام است؛ از مشاوره تا اجرا، همه‌چیز با دقت و سلیقه شما
              شکل می‌گیرد.
            </h2>
            <p className="mt-5 max-w-2xl text-sm leading-8 text-[#6f6058]">
              {name} با مدیریت میترا صادقیان فعالیت می‌کند. ما باور داریم هر فرد زیبایی منحصربه‌فرد
              خود را دارد؛ به همین دلیل خدمات را بر اساس فرم چهره، جنس مو و پوست و سلیقه شما تنظیم
              می‌کنیم.
            </p>
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-2 text-xs font-medium text-[#1f1815] underline decoration-[#a8583f] decoration-1 underline-offset-8 transition-colors hover:text-[#a8583f] sm:text-sm"
            >
              <Instagram className="size-4 text-[#a8583f]" />
              نمونه کارها در اینستاگرام {INSTAGRAM_HANDLE}
              <ArrowUpLeft className="size-3.5" />
            </a>
            <ul className="mt-7 grid gap-3 sm:grid-cols-2">
              {[
                "مشاوره تخصصی پیش از شروع کار",
                "محصولات شناخته‌شده و معتبر",
                "رعایت کامل نکات بهداشتی",
                "هماهنگی آسان نوبت با تماس",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-xs leading-6 text-[#4d4039] sm:text-sm">
                  <Check className="mt-0.5 size-4 shrink-0 text-[#a8583f]" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section id="services-preview" className="border-t border-[#e2d8cd]">
        <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="flex items-center gap-3 text-[11px] text-[#a8583f]">
                <span className="h-px w-8 bg-[#a8583f]" aria-hidden="true" />
                خدمات سالن
              </p>
              <h2 className="mt-3 text-2xl font-medium sm:text-3xl lg:text-4xl">خدمات ما</h2>
            </div>
            <a
              href={`${base}/services`}
              className="inline-flex items-center gap-2 text-xs font-medium text-[#1f1815] underline decoration-[#a8583f] decoration-1 underline-offset-8 transition-colors hover:text-[#a8583f] sm:text-sm"
            >
              جزئیات همه خدمات
              <ArrowUpLeft className="size-3.5" />
            </a>
          </div>

          <div className="mt-8 border-t border-[#e2d8cd]">
            {SERVICES.map((service, index) => (
              <a
                key={service.key}
                href={`${base}/services`}
                className="group grid grid-cols-[1fr_auto] items-center gap-4 border-b border-[#e2d8cd] py-5 transition-colors hover:bg-[#fbf8f4] sm:grid-cols-[56px_80px_1fr_auto] sm:gap-6 sm:py-6"
              >
                <span className="hidden text-[11px] text-[#a8583f] sm:block">
                  {toPersianDigits(String(index + 1).padStart(2, "0"))}
                </span>
                <span className="hidden size-14 overflow-hidden bg-[#eae2d8] sm:block lg:size-20">
                  <img
                    src={`${base}/images/${service.image}`}
                    alt=""
                    aria-hidden="true"
                    width={80}
                    height={80}
                    loading="lazy"
                    decoding="async"
                    className="size-full object-cover transition duration-500 group-hover:scale-105"
                  />
                </span>
                <span className="min-w-0">
                  <span className="block text-lg font-medium sm:text-xl lg:text-2xl">
                    {service.title}
                  </span>
                  <span className="mt-1.5 block max-w-2xl text-xs leading-6 text-[#7b6c63] sm:text-sm sm:leading-7">
                    {service.text}
                  </span>
                </span>
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-[#d8ccc0] text-[#1f1815] transition-colors group-hover:border-[#a8583f] group-hover:bg-[#a8583f] group-hover:text-white">
                  <ArrowUpLeft className="size-4" />
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-[#e2d8cd] bg-[#fbf8f4]">
        <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="flex items-center gap-3 text-[11px] text-[#a8583f]">
                <span className="h-px w-8 bg-[#a8583f]" aria-hidden="true" />
                گالری
              </p>
              <h2 className="mt-3 text-2xl font-medium sm:text-3xl lg:text-4xl">
                نگاهی به خدمات و فضای سالن
              </h2>
            </div>
            <a
              href={`${base}/gallery`}
              className="inline-flex items-center gap-2 text-xs font-medium text-[#1f1815] underline decoration-[#a8583f] decoration-1 underline-offset-8 transition-colors hover:text-[#a8583f] sm:text-sm"
            >
              مشاهده همه تصاویر
              <ArrowUpLeft className="size-3.5" />
            </a>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {previewGallery.map((item, index) => {
              const layout = [
                { span: "col-span-2", aspect: "aspect-[16/10]" },
                { span: "", aspect: "aspect-[4/5]" },
                { span: "", aspect: "aspect-[4/5]" },
                { span: "lg:col-span-2", aspect: "aspect-[4/5] lg:aspect-[16/10]" },
                { span: "lg:col-span-2", aspect: "aspect-[4/5] lg:aspect-[16/10]" },
              ][index] ?? { span: "", aspect: "aspect-[4/5]" };
              return (
              <a
                key={item.file}
                href={`${base}/gallery`}
                className={`group block ${layout.span}`}
              >
                <div className={`overflow-hidden bg-[#eae2d8] ${layout.aspect}`}>
                  <img
                    src={`${base}/images/${item.file}`}
                    alt={item.alt}
                    width={900}
                    height={1125}
                    loading="lazy"
                    decoding="async"
                    className="size-full object-cover transition duration-700 group-hover:scale-105"
                  />
                </div>
                <p className="mt-2.5 text-[11px] text-[#6f6058] sm:text-xs">{item.caption}</p>
              </a>
              );
            })}
          </div>
        </div>
      </section>

      <section className="border-t border-[#e2d8cd]">
        <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <p className="flex items-center gap-3 text-[11px] text-[#a8583f]">
            <span className="h-px w-8 bg-[#a8583f]" aria-hidden="true" />
            مسیر رزرو نوبت
          </p>
          <h2 className="mt-3 max-w-xl text-2xl font-medium leading-[1.5] sm:text-3xl lg:text-4xl">
            در سه قدم ساده نوبت خود را بگیرید
          </h2>

          <div className="mt-10 grid gap-8 sm:grid-cols-3 sm:gap-6">
            {STEPS.map((step) => (
              <div key={step.title} className="border-t border-[#1f1815] pt-5">
                <span className="text-3xl font-normal text-[#a8583f] sm:text-4xl">{step.number}</span>
                <h3 className="mt-3 text-lg font-medium sm:text-xl">{step.title}</h3>
                <p className="mt-2 text-xs leading-7 text-[#7b6c63] sm:text-sm">{step.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden border-t border-[#e2d8cd] bg-[#1f1815] text-white">
        <img
          src={`${base}/images/hero-salon.jpg`}
          alt=""
          aria-hidden="true"
          width={1280}
          height={692}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 size-full object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-[#1a120e]/60" aria-hidden="true" />
        <div className="relative mx-auto w-full max-w-4xl px-4 py-16 text-center sm:px-6 sm:py-24">
          <p className="text-[11px] text-[#d9a48f]">{name}</p>
          <p className="mt-4 text-2xl font-medium leading-[1.6] sm:text-3xl lg:text-4xl lg:leading-[1.55]">
            «زیبایی واقعی، اعتماد به نفس است؛ ما اینجا هستیم تا آن را در آینه ببینید.»
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            {primaryPhone ? (
              <a
                href={telHref(primaryPhone)}
                className="inline-flex h-12 items-center gap-2.5 rounded-[3px] bg-[#f6f1ea] px-6 text-sm font-medium text-[#1f1815] transition-colors hover:bg-[#d9a48f]"
              >
                <Phone className="size-4" />
                <span dir="ltr">{toPersianDigits(primaryPhone)}</span>
              </a>
            ) : null}
            <a
              href={`${base}/contact`}
              className="inline-flex h-12 items-center gap-2 rounded-[3px] border border-white/40 px-6 text-sm text-white transition-colors hover:border-white hover:bg-white/10"
            >
              آدرس و مسیر
            </a>
          </div>
        </div>
      </section>

      <section className="border-t border-[#e2d8cd] bg-[#fbf8f4]">
        <div className="mx-auto grid w-full max-w-7xl gap-8 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-12 lg:gap-10 lg:px-8">
          <div className="lg:col-span-4">
            <p className="flex items-center gap-3 text-[11px] text-[#a8583f]">
              <span className="h-px w-8 bg-[#a8583f]" aria-hidden="true" />
              پرسش‌های پرتکرار
            </p>
            <h2 className="mt-3 text-2xl font-medium sm:text-3xl">شاید بپرسید</h2>
            <p className="mt-4 text-xs leading-7 text-[#7b6c63] sm:text-sm">
              اگر پاسخ پرسش خود را پیدا نکردید، با شماره سالن تماس بگیرید؛ با خوشحالی راهنمایی‌تان
              می‌کنیم.
            </p>
          </div>
          <div className="lg:col-span-8">
            <div className="border-t border-[#e2d8cd]">
              {FAQ.map((item) => (
                <details key={item.question} className="group border-b border-[#e2d8cd]">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-sm font-medium sm:text-base [&::-webkit-details-marker]:hidden">
                    {item.question}
                    <Plus className="size-4 shrink-0 text-[#a8583f] transition-transform duration-300 group-open:rotate-45" />
                  </summary>
                  <p className="max-w-2xl pb-5 text-xs leading-7 text-[#6f6058] sm:text-sm sm:leading-8">
                    {item.answer}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
