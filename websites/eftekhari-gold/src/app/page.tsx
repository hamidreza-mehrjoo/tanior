import { getSiteData } from "@/lib/site";
import { SiteShell } from "@/components/SiteShell";
import { ProductCard } from "@/components/ProductCard";
import { ArrowLeft, BadgeCheck, Gem, GoldBar, GoldCoin, MapPin, Phone, ShieldCheck, Sparkles } from "@/components/Icons";
import { formatGoldPrice, telHref, toPersianDigits } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function HomePage() {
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
  const products = site.products ?? [];
  const categories = site.categories ?? [];
  const contacts = (site.contacts ?? []).filter((contact) => contact.phone_number.trim() !== "");
  const featured = products.slice(0, 6);
  const primaryPhone = contacts[0]?.phone_number ?? "";

  const showcaseImages: string[] = [];
  for (const product of products) {
    const image = product.images.find((item) => item.is_primary) ?? product.images[0];
    if (image?.url) showcaseImages.push(image.url);
  }

  const bandImage = showcaseImages[4] ?? showcaseImages[0] ?? null;

  const categoryImage = (categoryId: number): string | null => {
    for (const product of products) {
      if (product.category_id !== categoryId) continue;
      const image = product.images.find((item) => item.is_primary) ?? product.images[0];
      if (image?.url) return image.url;
    }
    return null;
  };

  const features = [
    {
      icon: BadgeCheck,
      title: "عیار و وزن شفاف",
      text: "مشخصات کامل هر قطعه طلا، از عیار و وزن تا اجرت ساخت، در صفحه محصول درج شده است.",
      tone: "gold",
    },
    {
      icon: Gem,
      title: "تنوع دسته‌بندی",
      text: "محصولات طلا و جواهری افتخاری در دسته‌بندی‌های مختلف معرفی شده‌اند تا انتخاب آسان‌تر باشد.",
      tone: "jade",
    },
    {
      icon: ShieldCheck,
      title: "بازدید حضوری",
      text: "فروشگاه اینترنتی نیست؛ برای دیدن و خرید محصولات به طلا و جواهری افتخاری مراجعه حضوری کنید.",
      tone: "gold",
    },
  ];

  return (
    <SiteShell site={site} active="home">
      <section className="relative overflow-hidden border-b border-[#eadfc9] bg-gradient-to-bl from-[#fffaf0] via-[#fbf4e4] to-[#f2e6cf]">
        <div
          className="pointer-events-none absolute -top-24 left-1/4 size-80 rounded-full bg-[#e8c97a]/30 blur-[90px]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-32 right-0 size-96 rounded-full bg-[#d9b05a]/25 blur-[110px]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute top-10 right-10 size-40 rounded-full border border-dashed border-[#d9b05a]/40"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute top-1/3 left-0 size-56 rounded-full bg-[#0f6b52]/10 blur-[100px]"
          aria-hidden="true"
        />

        <div className="relative mx-auto grid w-full max-w-6xl gap-8 px-5 py-10 sm:px-8 sm:py-14 md:grid-cols-2 md:items-center md:gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:gap-12 lg:py-20">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#e3d2ad] bg-white/80 px-3.5 py-1.5 text-xs text-[#8a6a2a] shadow-[0_10px_24px_-18px_rgba(166,124,28,0.7)]">
                <Sparkles className="size-3.5" />
                {activity || "فروشگاه طلا و جواهر"}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#cfe3d9] bg-[#e8f3ee] px-3 py-1.5 text-xs font-medium text-[#0b3d31] shadow-[0_10px_24px_-16px_rgba(200,175,130,0.65)]">
                <ShieldCheck className="size-3.5" />
                مراجعه حضوری
              </span>
            </div>

            <h1 className="mt-5 text-3xl leading-[1.4] font-bold text-[#1c1917] sm:text-4xl sm:leading-[1.35] lg:text-5xl">
              {name}
              <span className="mt-3 block text-lg font-medium text-[#a67c1c] sm:text-xl">
                درخشش ماندگار، انتخابی با اطمینان
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-sm leading-8 text-[#57534e]">
              فروشگاه طلا و جواهری افتخاری؛ محصولات فروشگاه را با مشخصات کامل عیار، وزن و اجرت و ...
              ببینید و برای خرید و بازدید حضوری مراجعه کنید.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href={`${base}/products`}
                className="inline-flex h-12 items-center gap-2 rounded-xl bg-gradient-to-l from-[#c9962f] to-[#8a6417] px-6 text-sm font-medium text-white shadow-[0_18px_36px_-14px_rgba(166,124,28,0.95)] transition hover:brightness-105"
              >
                مشاهده محصولات
                <ArrowLeft className="size-4" />
              </a>
              <a
                href={`${base}/contact`}
                className="inline-flex h-12 items-center gap-2 rounded-xl border border-[#d9c08a] bg-white/80 px-5 text-sm text-[#57534e] shadow-[0_14px_28px_-20px_rgba(200,175,130,0.55)] transition hover:border-[#0f6b52] hover:text-[#0b3d31]"
              >
                ارتباط با ما
              </a>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-2 sm:gap-3">
              <div className="flex flex-col items-center rounded-xl border border-[#e3d2ad] bg-white/80 p-2 text-center shadow-[0_12px_24px_-18px_rgba(166,124,28,0.4)] backdrop-blur">
                <span className="grid size-7 place-items-center rounded-lg bg-[#f7efdf] text-[#a67c1c]">
                  <GoldBar className="size-4" />
                </span>
                <p className="mt-1 text-[0.6rem] font-medium text-[#8a7a5c]">طلا ۱۸ عیار</p>
                <p className="mt-0.5 text-[0.7rem] font-bold text-[#1c1917] sm:text-xs">
                  {formatGoldPrice((site as { gold_prices?: { gold_18?: number } | null }).gold_prices?.gold_18)}
                </p>
              </div>
              <div className="flex flex-col items-center rounded-xl border border-[#e3d2ad] bg-white/80 p-2 text-center shadow-[0_12px_24px_-18px_rgba(166,124,28,0.4)] backdrop-blur">
                <span className="grid size-7 place-items-center rounded-lg bg-[#f7efdf] text-[#a67c1c]">
                  <GoldBar className="size-4" />
                </span>
                <p className="mt-1 text-[0.6rem] font-medium text-[#8a7a5c]">طلا ۲۴ عیار</p>
                <p className="mt-0.5 text-[0.7rem] font-bold text-[#1c1917] sm:text-xs">
                  {formatGoldPrice((site as { gold_prices?: { gold_24?: number } | null }).gold_prices?.gold_24)}
                </p>
              </div>
              <div className="flex flex-col items-center rounded-xl border border-[#cfe3d9] bg-white/80 p-2 text-center shadow-[0_12px_24px_-20px_rgba(200,175,130,0.4)] backdrop-blur">
                <span className="grid size-7 place-items-center rounded-lg bg-[#e8f3ee] text-[#0f6b52]">
                  <GoldCoin className="size-4" />
                </span>
                <p className="mt-1 text-[0.6rem] font-medium text-[#8a7a5c]">سکه تمام بهار آزادی</p>
                <p className="mt-0.5 text-[0.7rem] font-bold text-[#1c1917] sm:text-xs">
                  {formatGoldPrice((site as { gold_prices?: { coin?: number | null } | null }).gold_prices?.coin)}
                </p>
              </div>
            </div>

          </div>

          <div className="relative mx-auto w-full max-w-[260px] sm:max-w-sm md:max-w-[280px] lg:max-w-md">
            {site.store_image ? (
              <div className="overflow-hidden rounded-[2.5rem] border border-[#e3d2ad] bg-white p-2.5 shadow-[0_36px_70px_-36px_rgba(166,124,28,0.65)]">
                <img
                  src={site.store_image}
                  alt={`تصویر فروشگاه ${name}`}
                  className="aspect-square w-full rounded-[2rem] object-cover"
                />
              </div>
            ) : showcaseImages.length >= 2 ? (
              <div className="relative py-4">
                <div
                  className="absolute inset-8 rounded-[3rem] border border-[#d9bf86]/50"
                  aria-hidden="true"
                />
                <div className="relative overflow-hidden rounded-[2.5rem] border border-[#e3d2ad] bg-white p-2.5 shadow-[0_36px_70px_-36px_rgba(166,124,28,0.65)]">
                  <img
                    src={showcaseImages[0]}
                    alt={`محصولات ${name}`}
                    className="aspect-square w-full rounded-[2rem] object-cover"
                  />
                  <div className="absolute inset-x-2.5 bottom-2.5 rounded-b-[2rem] bg-gradient-to-t from-[#0b3d31]/85 via-[#0b3d31]/20 to-transparent px-5 pt-16 pb-4">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#cfe3d9] bg-white/95 px-3 py-1.5 text-[0.68rem] font-medium text-[#0b3d31] shadow-[0_10px_22px_-14px_rgba(200,175,130,0.7)] backdrop-blur">
                      <Gem className="size-3.5 text-[#a67c1c]" />
                      {toPersianDigits(products.length)} محصول طلا و جواهر
                    </span>
                  </div>
                </div>

                {showcaseImages.length >= 3 ? (
                  <>
                    <div className="absolute -top-1 -right-3 hidden w-24 overflow-hidden rounded-2xl border-4 border-[#fbf4e4] bg-white shadow-xl sm:block sm:w-32">
                      <img
                        src={showcaseImages[1]}
                        alt={`محصول ${name}`}
                        className="aspect-square w-full object-cover"
                      />
                    </div>
                    <div className="absolute -bottom-1 -left-3 hidden w-24 overflow-hidden rounded-2xl border-4 border-[#fbf4e4] bg-white shadow-xl sm:block sm:w-32">
                      <img
                        src={showcaseImages[2]}
                        alt={`محصول ${name}`}
                        className="aspect-square w-full object-cover"
                      />
                    </div>
                  </>
                ) : null}
              </div>
            ) : (
              <div className="relative grid aspect-square place-items-center rounded-[2.5rem] border border-[#e3d2ad] bg-gradient-to-br from-white via-[#fbf4e4] to-[#f0e0bf] shadow-[0_30px_60px_-36px_rgba(166,124,28,0.55)]">
                <div className="text-center">
                  <span className="mx-auto grid size-20 place-items-center rounded-full bg-gradient-to-br from-[#d4a94a] to-[#a67c1c] text-white shadow-[0_18px_36px_-18px_rgba(166,124,28,0.9)]">
                    <Gem className="size-9" />
                  </span>
                  <p className="mt-5 px-4 text-lg font-bold text-[#1c1917]">{name}</p>
                  <p className="mt-1 text-xs tracking-[0.2em] text-[#9a7b3a]">GOLD GALLERY</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-5 py-12 sm:px-8">
        <div className="grid gap-4 sm:grid-cols-3">
          {features.map((item) => (
            <div
              key={item.title}
              className={
                item.tone === "jade"
                  ? "group rounded-2xl border border-[#cfe3d9] bg-white p-5 shadow-[0_20px_40px_-30px_rgba(200,175,130,0.5)] transition duration-300 hover:-translate-y-0.5 hover:border-[#0f6b52]/50 hover:shadow-[0_26px_48px_-28px_rgba(200,175,130,0.6)]"
                  : "group rounded-2xl border border-[#e3d2ad] bg-white p-5 shadow-[0_20px_40px_-28px_rgba(166,124,28,0.5)] transition duration-300 hover:-translate-y-0.5 hover:border-[#c9a75f] hover:shadow-[0_26px_48px_-26px_rgba(166,124,28,0.6)]"
              }
            >
              <span
                className={
                  item.tone === "jade"
                    ? "grid size-10 place-items-center rounded-xl bg-[#e8f3ee] text-[#0f6b52] transition group-hover:bg-gradient-to-br group-hover:from-[#14805f] group-hover:to-[#0b3d31] group-hover:text-white"
                    : "grid size-10 place-items-center rounded-xl bg-[#f7efdf] text-[#a67c1c] transition group-hover:bg-gradient-to-br group-hover:from-[#d4a94a] group-hover:to-[#a67c1c] group-hover:text-white"
                }
              >
                <item.icon className="size-5" />
              </span>
              <h2 className="mt-4 text-sm font-semibold text-[#1c1917]">{item.title}</h2>
              <p className="mt-1.5 text-xs leading-6 text-[#78716c]">{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      {categories.length > 0 ? (
        <section className="mx-auto w-full max-w-6xl px-5 pb-6 sm:px-8">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-[#a67c1c]">دسته‌بندی‌ها</p>
              <h2 className="mt-1 text-2xl font-bold text-[#1c1917] sm:text-3xl">
                خرید بر اساس دسته‌بندی
              </h2>
            </div>
            <a
              href={`${base}/products`}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#a67c1c] hover:text-[#8a6417]"
            >
              همه محصولات
              <ArrowLeft className="size-4" />
            </a>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
            {categories.map((category) => {
              const image = categoryImage(category.id);
              return (
                <a
                  key={category.id}
                  href={`${base}/products?category=${category.slug}`}
                  className="group relative overflow-hidden rounded-2xl border border-[#e3d2ad] bg-white shadow-[0_20px_40px_-26px_rgba(166,124,28,0.55)] transition duration-300 hover:-translate-y-1 hover:border-[#c9a75f] hover:shadow-[0_28px_50px_-24px_rgba(166,124,28,0.65)]"
                >
                  <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-[#f6ecd8] via-[#fbf5e8] to-[#efe0c2]">
                    {image ? (
                      <img
                        src={image}
                        alt={category.name}
                        className="size-full object-cover transition duration-500 group-hover:scale-110"
                      />
                    ) : (
                      <div className="grid size-full place-items-center">
                        <Gem className="size-8 text-[#c9a75f]/60" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0b3d31]/90 via-[#0b3d31]/20 to-transparent" />
                    <div className="absolute inset-x-3 bottom-2.5 flex items-center justify-between gap-2 text-white">
                      <span className="text-xs font-bold sm:text-sm">{category.name}</span>
                      <span className="rounded-full bg-[#e8c97a] px-2 py-0.5 text-[0.62rem] font-semibold text-[#3b2c0c] shadow-[0_6px_14px_-8px_rgba(0,0,0,0.7)]">
                        {toPersianDigits(category.products_count)} محصول
                      </span>
                    </div>
                  </div>
                </a>
              );
            })}
          </div>
        </section>
      ) : null}

      <section className="mx-auto w-full max-w-6xl px-5 py-14 sm:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium text-[#a67c1c]">گنجینه محصولات</p>
            <h2 className="mt-1 text-2xl font-bold text-[#1c1917] sm:text-3xl">محصولات منتخب</h2>
          </div>
          {products.length > 0 ? (
            <a
              href={`${base}/products`}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#a67c1c] hover:text-[#8a6417]"
            >
              مشاهده همه محصولات
              <ArrowLeft className="size-4" />
            </a>
          ) : null}
        </div>

        {featured.length === 0 ? (
          <div className="mt-8 rounded-3xl border border-dashed border-[#e0d2b7] bg-white/70 px-6 py-16 text-center">
            <span className="mx-auto grid size-12 place-items-center rounded-full bg-[#f5ecd9] text-[#b08a3e]">
              <Gem className="size-5" />
            </span>
            <p className="mt-4 text-sm font-medium text-[#1c1917]">
              هنوز محصولی برای نمایش ثبت نشده است.
            </p>
            <p className="mx-auto mt-2 max-w-md text-xs leading-6 text-[#78716c]">
              محصولات طلا و جواهری افتخاری به‌زودی در این بخش نمایش داده می‌شود. برای اطلاعات بیشتر با ما
              تماس بگیرید.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((product) => (
              <ProductCard key={product.id} product={product} basePath={base} shop={site.shop} />
            ))}
          </div>
        )}
      </section>

      <section className="mx-auto w-full max-w-6xl px-5 pb-16 sm:px-8">
        <div className="relative overflow-hidden rounded-[2.5rem] border border-[#c9a75f]/40 bg-[#0b3d31] text-white shadow-[0_30px_60px_-30px_rgba(200,175,130,0.75)]">
          {bandImage ? (
            <img
              src={bandImage}
              alt=""
              className="absolute inset-0 size-full object-cover opacity-55"
            />
          ) : null}
          <div
            className="absolute inset-0 bg-gradient-to-l from-[#072a22]/95 via-[#0b3d31]/82 to-[#0b3d31]/40"
            aria-hidden="true"
          />
          <div className="relative grid gap-8 p-6 sm:p-10 lg:grid-cols-[1fr_auto] lg:items-center">
            <div>
              <p className="text-xs font-medium text-[#e8c97a]">تجربه خرید حضوری</p>
              <h2 className="mt-2 text-2xl font-bold leading-[1.5] sm:text-3xl">
                برای دیدن محصولات به طلا و جواهری افتخاری تشریف بیارید
              </h2>
              {address ? (
                <p className="mt-4 flex items-start gap-2 text-sm leading-8 text-[#dbe7de]">
                  <MapPin className="mt-1.5 size-4 shrink-0 text-[#e8c97a]" />
                  <span>{address}</span>
                </p>
              ) : null}
              {contacts.length > 0 ? (
                <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm text-[#dbe7de]">
                  {contacts.map((contact, index) => (
                    <span
                      key={`${contact.phone_number}-${index}`}
                      className="inline-flex items-center gap-2"
                    >
                      <Phone className="size-4 shrink-0 text-[#e8c97a]" />
                      {contact.title ? <span className="text-[#a9c7b6]">{contact.title}:</span> : null}
                      <a
                        href={telHref(contact.phone_number)}
                        dir="ltr"
                        className="font-medium text-white transition-colors hover:text-[#e8c97a]"
                      >
                        {toPersianDigits(contact.phone_number)}
                      </a>
                    </span>
                  ))}
                </div>
              ) : null}
              {site.map_url ? (
                <a
                  href={site.map_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-[#e8c97a] hover:text-white"
                >
                  مشاهده موقعیت روی نقشه
                  <ArrowLeft className="size-4" />
                </a>
              ) : null}
            </div>

            <div className="flex flex-wrap gap-3">
              <a
                href={`${base}/contact`}
                className="inline-flex h-12 items-center gap-2 rounded-xl bg-gradient-to-l from-[#e0b455] via-[#c99a35] to-[#8a6417] px-6 text-sm font-medium text-white shadow-[0_16px_34px_-14px_rgba(0,0,0,0.75)] transition hover:brightness-105"
              >
                ارتباط با ما
                <ArrowLeft className="size-4" />
              </a>
              {primaryPhone ? (
                <a
                  href={telHref(primaryPhone)}
                  className="inline-flex h-12 items-center gap-2 rounded-xl border border-[#cfe3d9]/40 bg-white/10 px-5 text-sm text-white backdrop-blur transition hover:border-[#e8c97a] hover:text-[#e8c97a]"
                >
                  <Phone className="size-4" />
                  تماس تلفنی
                </a>
              ) : null}
            </div>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
