import { getSiteData } from "@/lib/site";
import { SiteShell } from "@/components/SiteShell";
import { GALLERY } from "@/lib/content";
import { ArrowLeft, ArrowUpLeft, Phone } from "@/components/Icons";
import { telHref } from "@/lib/format";

export const dynamic = "force-dynamic";

const LAYOUT = [
  { span: "col-span-2", aspect: "aspect-[16/10]" },
  { span: "", aspect: "aspect-[4/5]" },
  { span: "", aspect: "aspect-[4/5]" },
  { span: "lg:col-span-2", aspect: "aspect-[4/5] lg:aspect-[16/10]" },
  { span: "lg:col-span-2", aspect: "aspect-[4/5] lg:aspect-[16/10]" },
];

export default async function GalleryPage() {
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
  const base = site.base_path ?? "";
  const contacts = (site.contacts ?? []).filter((contact) => contact.phone_number.trim() !== "");
  const primaryPhone = contacts[0]?.phone_number ?? "";

  return (
    <SiteShell site={site} active="gallery">
      <section className="relative overflow-hidden bg-[#1f1815] text-white">
        <img
          src={`${base}/images/gallery-nails.jpg`}
          alt=""
          aria-hidden="true"
          width={1184}
          height={880}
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
            گالری تصاویر
          </p>
          <h1 className="mt-4 max-w-3xl text-3xl font-medium leading-[1.35] sm:text-4xl lg:text-5xl">
            گالری {name}
          </h1>
          <p className="mt-5 max-w-xl text-xs leading-7 text-[#e6d6c8] sm:text-sm sm:leading-8">
            تصاویری از فضای سالن و بخشی از خدمات ما در مو، میکاپ، ناخن و مراقبت از پوست.
          </p>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-6">
          {GALLERY.map((item, index) => {
            const layout = LAYOUT[index] ?? LAYOUT[1];
            return (
              <figure key={item.file} className={`group ${layout.span}`}>
                <div className={`overflow-hidden bg-[#eae2d8] ${layout.aspect}`}>
                  <img
                    src={`${base}/images/${item.file}`}
                    alt={item.alt}
                    width={900}
                    height={1125}
                    loading={index === 0 ? "eager" : "lazy"}
                    decoding="async"
                    className="size-full object-cover transition duration-700 group-hover:scale-105"
                  />
                </div>
                <figcaption className="mt-2.5 flex items-center justify-between gap-2 text-[11px] text-[#6f6058] sm:text-xs">
                  {item.caption}
                  <span className="text-[#a8583f]">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </figcaption>
              </figure>
            );
          })}
        </div>

        <div className="mt-14 flex flex-col items-start gap-4 border-t border-[#e2d8cd] pt-8 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-medium sm:text-2xl">
              می‌خواهید نتیجه کار را از نزدیک ببینید؟
            </h2>
            <p className="mt-2 max-w-xl text-xs leading-7 text-[#7b6c63] sm:text-sm">
              برای دیدن فضای سالن و دریافت مشاوره، به {name} مراجعه کنید یا برای هماهنگی نوبت تماس
              بگیرید.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            {primaryPhone ? (
              <a
                href={telHref(primaryPhone)}
                className="inline-flex h-11 items-center gap-2 rounded-[3px] bg-[#1f1815] px-5 text-xs font-medium text-[#f6f1ea] transition-colors hover:bg-[#a8583f] sm:text-sm"
              >
                <Phone className="size-4" />
                رزرو نوبت
              </a>
            ) : null}
            <a
              href={`${base}/contact`}
              className="inline-flex h-11 items-center gap-2 rounded-[3px] border border-[#1f1815] px-5 text-xs text-[#1f1815] transition-colors hover:bg-[#1f1815] hover:text-[#f6f1ea] sm:text-sm"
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
