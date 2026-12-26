import { getSiteData } from "@/lib/site";
import { SiteShell } from "@/components/SiteShell";
import { ArrowLeft, Gem, MapPin, Phone, Store } from "@/components/Icons";
import { telHref, toPersianDigits } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const site = await getSiteData();

  if (!site) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#fbf8f2] px-5 py-12 text-[#1c1917]">
        <section className="w-full max-w-[760px] rounded-3xl border border-[#eadfc9] bg-gradient-to-br from-[#fffaf0] to-[#f2e6cf] px-6 py-12 text-center">
          <h1 className="mb-3 text-2xl font-bold">سایت در حال توسعه می باشد</h1>
          <p className="text-sm leading-8 text-[#57534e]">اطلاعات این وب‌سایت به‌زودی نمایش داده می‌شود.</p>
        </section>
      </main>
    );
  }

  const name = (site.business_name ?? site.store.name).trim();
  const activity = site.business_activity?.trim() ?? "";
  const address = site.business_address?.trim() ?? "";
  const base = site.base_path ?? "";
  const contacts = (site.contacts ?? []).filter((contact) => contact.phone_number.trim() !== "");
  const mapUrl =
    site.map_url ||
    (address
      ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`
      : null);

  const productImage = (site.products ?? [])
    .map((product) => product.images.find((item) => item.is_primary) ?? product.images[0])
    .find((image) => image?.url)?.url ?? null;
  const sideImage = site.store_image || productImage;
  const heroImage = `${base}/images/hero-contact.jpg`;

  return (
    <SiteShell site={site} active="contact">
      <section className="relative overflow-hidden border-b border-[#0b3d31] bg-[#0b3d31] text-white">
        <img
          src={heroImage}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 size-full object-cover object-center opacity-75"
        />
        <div
          className="absolute inset-0 bg-gradient-to-l from-[#072a22]/70 via-[#0b3d31]/55 to-[#0b3d31]/25"
          aria-hidden="true"
        />
        <div className="relative mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
          <p className="text-xs font-medium text-[#e8c97a]">در خدمت شما هستیم</p>
          <h1 className="mt-2 w-full text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl">ارتباط با ما</h1>
          <p className="mt-4 max-w-2xl text-sm leading-8 text-[#dbe7de]">
            برای بازدید از طلا و جواهری افتخاری، مشاهده حضوری محصولات یا دریافت اطلاعات بیشتر از راه‌های
            زیر با ما در ارتباط باشید.
          </p>
          <span className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-[#cfe3d9]/40 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-white backdrop-blur">
            <Store className="size-3.5" />
            مراجعه حضوری • بدون فروش اینترنتی
          </span>
        </div>
      </section>
      <section className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
        <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
          <div className="space-y-5">
            {address ? (
              <div className="rounded-[2rem] border border-[#e3d2ad] bg-white p-6 shadow-[0_24px_50px_-32px_rgba(166,124,28,0.55)] sm:p-7">
                <div className="flex items-start gap-4">
                  <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-[#f7efdf] text-[#a67c1c] shadow-[0_10px_22px_-16px_rgba(166,124,28,0.7)]">
                    <MapPin className="size-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#1c1917]">{name}</p>
                    <h2 className="text-base font-bold text-[#1c1917]">آدرس و موقعیت</h2>
                    <p className="mt-2 text-sm leading-8 text-[#57534e]">{address}</p>
                    {mapUrl ? (
                      <a
                        href={mapUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-4 inline-flex h-10 items-center gap-2 rounded-xl bg-gradient-to-l from-[#c9962f] to-[#8a6417] px-4 text-xs font-medium text-white shadow-[0_14px_28px_-12px_rgba(166,124,28,0.95)] transition hover:brightness-105"
                      >
                        مسیریابی روی نقشه
                        <ArrowLeft className="size-3.5" />
                      </a>
                    ) : null}
                  </div>
                </div>
              </div>
            ) : null}

            <div className="rounded-[2rem] border border-[#cfe3d9] bg-white p-6 shadow-[0_24px_50px_-30px_rgba(200,175,130,0.5)] sm:p-7">
              <div className="flex items-start gap-4">
                <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-[#e8f3ee] text-[#0f6b52] shadow-[0_10px_22px_-16px_rgba(200,175,130,0.6)]">
                  <Phone className="size-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="text-base font-bold text-[#1c1917]">شماره‌های تماس</h2>
                  {contacts.length === 0 ? (
                    <p className="mt-2 text-sm text-[#78716c]">شماره تماسی ثبت نشده است.</p>
                  ) : (
                    <ul className="mt-3 space-y-3">
                      {contacts.map((contact, index) => (
                        <li
                          key={`${contact.phone_number}-${index}`}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#eadfc9] bg-[#fdfaf3] px-4 py-3 shadow-[0_10px_20px_-18px_rgba(166,124,28,0.6)]"
                        >
                          <span className="text-xs text-[#78716c]">
                            {contact.title || `شماره تماس ${toPersianDigits(index + 1)}`}
                          </span>
                          <a
                            href={telHref(contact.phone_number)}
                            dir="ltr"
                            className="text-sm font-semibold text-[#1c1917] transition-colors hover:text-[#0b3d31]"
                          >
                            {toPersianDigits(contact.phone_number)}
                          </a>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>

            <div className="rounded-[2rem] border border-[#e3d2ad] bg-white p-6 shadow-[0_24px_50px_-32px_rgba(166,124,28,0.55)] sm:p-7">
              <div className="flex items-start gap-4">
                <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-[#f7efdf] text-[#a67c1c] shadow-[0_10px_22px_-16px_rgba(166,124,28,0.7)]">
                  <Store className="size-5" />
                </span>
                <div>
                  <h2 className="text-base font-bold text-[#1c1917]">مراجعه حضوری</h2>
                  <p className="mt-2 text-sm leading-8 text-[#57534e]">
                    {name}
                    {activity ? ` — ${activity}` : ""}؛ فروشگاه اینترنتی ندارد و خرید و بازدید
                    محصولات به‌صورت حضوری انجام می‌شود.
                  </p>
                  <a
                    href={`${base}/products`}
                    className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-[#a67c1c] hover:text-[#8a6417]"
                  >
                    مشاهده محصولات طلا و جواهری افتخاری
                    <ArrowLeft className="size-4" />
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:sticky lg:top-24">
            {sideImage ? (
              <figure className="overflow-hidden rounded-[2rem] border border-[#e3d2ad] bg-white p-2.5 shadow-[0_28px_56px_-32px_rgba(166,124,28,0.6)]">
                <img
                  src={sideImage}
                  alt={site.store_image ? `تصویر فروشگاه ${name}` : `گالری طلا و جواهر ${name}`}
                  className="aspect-square w-full rounded-[1.6rem] object-cover"
                />
                <figcaption className="px-3 py-3 text-center text-xs text-[#8a7a5c]">
                  {site.store_image ? `تصویر فروشگاه ${name}` : `گالری طلا و جواهر ${name}`}
                </figcaption>
              </figure>
            ) : (
              <div className="relative grid aspect-[4/3] place-items-center overflow-hidden rounded-[2rem] border border-[#e3d2ad] bg-gradient-to-br from-white via-[#fbf4e4] to-[#f0e0bf] p-8 text-center shadow-[0_28px_56px_-34px_rgba(166,124,28,0.6)] lg:aspect-[4/5]">
                <div
                  className="pointer-events-none absolute inset-8 rounded-full border border-dashed border-[#0f6b52]/30"
                  aria-hidden="true"
                />
                <div className="relative">
                  <span className="mx-auto grid size-16 place-items-center rounded-full bg-gradient-to-br from-[#d4a94a] to-[#a67c1c] text-white shadow-[0_18px_36px_-18px_rgba(166,124,28,0.9)]">
                    <Gem className="size-7" />
                  </span>
                  <p className="mt-4 text-lg font-bold text-[#1c1917]">{name}</p>
                  {activity ? <p className="mt-1 text-xs text-[#8a6a2a]">{activity}</p> : null}
                </div>
              </div>
            )}
          </div>
        </div>

        {site.map_embed_url ? (
          <div className="mt-8 overflow-hidden rounded-[2rem] border border-[#cfe3d9] bg-white p-2 shadow-[0_26px_54px_-30px_rgba(200,175,130,0.55)]">
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
              <h2 className="flex items-center gap-2 text-sm font-bold text-[#0b3d31]">
                <MapPin className="size-4 text-[#a67c1c]" />
                موقعیت طلا و جواهری افتخاری روی نقشه
              </h2>
            </div>
            <iframe
              src={site.map_embed_url}
              title={`موقعیت فروشگاه ${name} روی نقشه`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
              className="h-[320px] w-full rounded-[1.5rem] border-0 sm:h-[420px]"
            />
          </div>
        ) : null}
      </section>
    </SiteShell>
  );
}
