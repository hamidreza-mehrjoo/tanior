import { getSiteData } from "@/lib/site";
import { SiteShell } from "@/components/SiteShell";
import { ArrowUpLeft, Check, Instagram, MapPin, Phone } from "@/components/Icons";
import { INSTAGRAM_HANDLE, INSTAGRAM_URL } from "@/lib/content";
import { telHref, toPersianDigits } from "@/lib/format";

export const dynamic = "force-dynamic";

const VALUES = [
  {
    number: "۰۱",
    title: "احترام و توجه به مراجع",
    text: "برای ما آرامش و رضایت شما در اولویت است. با حوصله به خواسته‌تان گوش می‌دهیم و تا رسیدن به نتیجه دلخواه همراهتان هستیم.",
  },
  {
    number: "۰۲",
    title: "کیفیت در جزئیات",
    text: "از انتخاب متریال تا اجرای نهایی کار، به جزئیات اهمیت می‌دهیم تا نتیجه‌ای تمیز، ماندگار و شیک به دست آید.",
  },
  {
    number: "۰۳",
    title: "بهداشت و ایمنی",
    text: "ابزار و وسایل کار پس از هر مراجع تمیز و ضدعفونی می‌شوند تا محیطی بهداشتی برای شما فراهم باشد.",
  },
  {
    number: "۰۴",
    title: "فضایی آرام",
    text: "محیط سالن دلباز و آرام است تا تجربه‌ای خوشایند و بی‌استرس از زیبایی داشته باشید.",
  },
];

const PROMISES = [
  "مشاوره صادقانه درباره خدمات و نتیجه کار",
  "استفاده از محصولات شناخته‌شده و معتبر",
  "رعایت کامل اصول بهداشتی",
  "هماهنگی نوبت به‌صورت تلفنی و منظم",
];

export default async function AboutPage() {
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
    <SiteShell site={site} active="about">
      <section className="relative overflow-hidden bg-[#1f1815] text-white">
        <img
          src={`${base}/images/gallery-lash-lift.jpg`}
          alt=""
          aria-hidden="true"
          width={900}
          height={1125}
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
            آشنایی با سالن
          </p>
          <h1 className="mt-4 max-w-3xl text-3xl font-medium leading-[1.35] sm:text-4xl lg:text-5xl">
            درباره {name}
          </h1>
          <p className="mt-5 max-w-xl text-xs leading-7 text-[#e6d6c8] sm:text-sm sm:leading-8">
            {activity}
            {address ? ` در ${address}` : ""}؛ فضایی برای زیبایی، آرامش و اعتماد بانوان.
          </p>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-12">
          <div className="lg:col-span-7">
            <p className="flex items-center gap-3 text-[11px] text-[#a8583f]">
              <span className="h-px w-8 bg-[#a8583f]" aria-hidden="true" />
              داستان ما
            </p>
            <h2 className="mt-3 text-2xl font-medium leading-[1.55] sm:text-3xl lg:text-4xl">
              زیبایی، هنر است؛ ما آن را با دقت اجرا می‌کنیم
            </h2>
            <p className="mt-5 text-sm leading-8 text-[#6f6058]">
              {name} با مدیریت میترا صادقیان و با هدف ارائه خدمات باکیفیت در حوزه زیبایی و آرایش
              بانوان فعالیت می‌کند. ما باور داریم هر فرد زیبایی منحصربه‌فرد خود را دارد؛ به همین
              دلیل خدمات را بر اساس فرم چهره، جنس مو و پوست و سلیقه شما تنظیم می‌کنیم.
            </p>
            <p className="mt-3 text-sm leading-8 text-[#6f6058]">
              خدمات ما شامل رنگ و لایت مو، کراتین و احیای مو، میکاپ، کاشت و طراحی ناخن، لیفت مژه و
              ابرو و اکستنشن مژه است و نمونه کارها در پیج اینستاگرام سالن منتشر می‌شود.
            </p>
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-2 text-xs font-medium text-[#1f1815] underline decoration-[#a8583f] decoration-1 underline-offset-8 transition-colors hover:text-[#a8583f] sm:text-sm"
            >
              <Instagram className="size-4 text-[#a8583f]" />
              اینستاگرام سالن {INSTAGRAM_HANDLE}
              <ArrowUpLeft className="size-3.5" />
            </a>

            <ul className="mt-7 grid gap-3 border-t border-[#e2d8cd] pt-6 sm:grid-cols-2">
              {PROMISES.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-xs leading-6 text-[#4d4039] sm:text-sm">
                  <Check className="mt-0.5 size-4 shrink-0 text-[#a8583f]" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-5">
            <div className="overflow-hidden bg-[#eae2d8]">
              <img
                src={`${base}/images/hero-salon.jpg`}
                alt={`فضای داخلی ${name}`}
                width={1280}
                height={692}
                loading="lazy"
                decoding="async"
                className="aspect-[4/5] w-full object-cover sm:aspect-[16/11] lg:aspect-[4/5]"
              />
            </div>
            <p className="mt-3 text-[11px] text-[#7b6c63]">فضای داخلی {name}</p>
          </div>
        </div>
      </section>

      <section className="border-t border-[#e2d8cd] bg-[#fbf8f4]">
        <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <p className="flex items-center gap-3 text-[11px] text-[#a8583f]">
            <span className="h-px w-8 bg-[#a8583f]" aria-hidden="true" />
            ارزش‌های ما
          </p>
          <h2 className="mt-3 text-2xl font-medium sm:text-3xl lg:text-4xl">
            به چه چیزهایی پایبند هستیم
          </h2>

          <div className="mt-8 grid gap-x-10 border-t border-[#e2d8cd] sm:grid-cols-2">
            {VALUES.map((value) => (
              <div key={value.number} className="border-b border-[#e2d8cd] py-6">
                <span className="text-[11px] text-[#a8583f]">{value.number}</span>
                <h3 className="mt-2 text-lg font-medium sm:text-xl">{value.title}</h3>
                <p className="mt-2 text-xs leading-7 text-[#7b6c63] sm:text-sm sm:leading-8">
                  {value.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-[#e2d8cd]">
        <div className="mx-auto flex w-full max-w-7xl flex-col items-start gap-6 px-4 py-12 sm:px-6 sm:py-16 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div>
            <h2 className="text-xl font-medium sm:text-2xl lg:text-3xl">
              میزبان حضور شما در {name} هستیم
            </h2>
            {address ? (
              <p className="mt-3 flex items-start gap-2 text-xs leading-6 text-[#6f6058]">
                <MapPin className="mt-0.5 size-4 shrink-0 text-[#a8583f]" />
                <span>{address}</span>
              </p>
            ) : null}
          </div>
          <div className="flex flex-wrap gap-3">
            <a
              href={`${base}/services`}
              className="inline-flex h-11 items-center gap-2 rounded-[3px] border border-[#1f1815] px-5 text-xs text-[#1f1815] transition-colors hover:bg-[#1f1815] hover:text-[#f6f1ea] sm:text-sm"
            >
              مشاهده خدمات
              <ArrowUpLeft className="size-3.5" />
            </a>
            {primaryPhone ? (
              <a
                href={telHref(primaryPhone)}
                className="inline-flex h-11 items-center gap-2 rounded-[3px] bg-[#1f1815] px-5 text-xs font-medium text-[#f6f1ea] transition-colors hover:bg-[#a8583f] sm:text-sm"
              >
                <Phone className="size-4" />
                <span dir="ltr">{toPersianDigits(primaryPhone)}</span>
              </a>
            ) : null}
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
