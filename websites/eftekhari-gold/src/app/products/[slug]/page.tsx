import { getSiteData } from "@/lib/site";
import { SiteShell } from "@/components/SiteShell";
import { ProductCard } from "@/components/ProductCard";
import { ArrowLeft, Gem, MapPin, Phone, ShieldCheck, Store } from "@/components/Icons";
import {
  formatPurity,
  formatWeight,
  formatWorkmanship,
  formatGoldPrice,
  telHref,
  toPersianDigits,
} from "@/lib/format";

export const dynamic = "force-dynamic";

type SpecItem = { label: string; value: string };

export default async function ProductPage({ params }: { params: { slug: string } }) {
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

  const base = site.base_path ?? "";
  const name = (site.business_name ?? site.store.name).trim();
  const address = site.business_address?.trim() ?? "";
  const contacts = (site.contacts ?? []).filter((contact) => contact.phone_number.trim() !== "");
  const products = site.products ?? [];
  const product = products.find((item) => item.slug === params.slug) ?? null;

  if (!product) {
    return (
      <SiteShell site={site} active="products">
        <section className="mx-auto flex w-full max-w-3xl flex-col items-center px-5 py-24 text-center sm:px-8">
          <span className="grid size-14 place-items-center rounded-full bg-[#f5ecd9] text-[#b08a3e]">
            <Gem className="size-6" />
          </span>
          <h1 className="mt-5 text-2xl font-bold">محصول پیدا نشد</h1>
          <p className="mt-3 text-sm leading-7 text-[#78716c]">
            این محصول در طلا و جواهری افتخاری ثبت نشده یا نمایش آن غیرفعال است.
          </p>
          <a
            href={`${base}/products`}
            className="mt-6 inline-flex h-11 items-center gap-2 rounded-xl bg-gradient-to-l from-[#b8862b] to-[#8a6417] px-5 text-sm font-medium text-white"
          >
            بازگشت به محصولات
            <ArrowLeft className="size-4" />
          </a>
        </section>
      </SiteShell>
    );
  }

  const specs: SpecItem[] = [{ label: "عیار", value: formatPurity(product.purity) }];
  if (product.weight) specs.push({ label: "وزن", value: formatWeight(product.weight) });
  if (product.workmanship_type && product.workmanship_value && site.shop) {
    specs.push({
      label: "اجرت ساخت",
      value: formatWorkmanship(product.workmanship_type, product.workmanship_value, site.shop.currency),
    });
  }
  if (product.product_code) specs.push({ label: "کد محصول", value: toPersianDigits(product.product_code) });
  if (product.category) specs.push({ label: "دسته‌بندی", value: product.category.name });

  const related = products
    .filter(
      (item) =>
        item.id !== product.id &&
        product.category &&
        (item.category_id === product.category_id || item.category?.slug === product.category.slug),
    )
    .slice(0, 3);

  const images = product.images.filter((image) => image.url);

  return (
    <SiteShell site={site} active="products">
      <div className="mx-auto w-full max-w-6xl px-5 py-8 sm:px-8 sm:py-10">
        <nav aria-label="مسیر صفحه" className="flex flex-wrap items-center gap-2 text-xs text-[#8a7a5c]">
          <a href={base === "" ? "/" : base} className="transition-colors hover:text-[#0f6b52]">
            صفحه اصلی
          </a>
          <span>/</span>
          <a href={`${base}/products`} className="transition-colors hover:text-[#0f6b52]">
            محصولات
          </a>
          <span>/</span>
          <span className="font-medium text-[#1c1917]">{product.name}</span>
        </nav>

        <article className="mt-6 grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
          <div>
            {images.length === 0 ? (
              <div className="grid aspect-[4/3] place-items-center rounded-[2rem] border border-[#e3d2ad] bg-gradient-to-br from-[#f6ecd8] via-[#fbf5e8] to-[#efe0c2] shadow-[0_24px_50px_-34px_rgba(166,124,28,0.55)]">
                <Gem className="size-16 text-[#c9a75f]/60" />
              </div>
            ) : (
              <div className="grid gap-3">
                <div className="overflow-hidden rounded-[2rem] border border-[#e3d2ad] bg-white p-2 shadow-[0_28px_56px_-32px_rgba(166,124,28,0.6)]">
                  <img
                    src={images[0].url ?? ""}
                    alt={images[0].alt_text ?? product.name}
                    className="aspect-square w-full rounded-[1.6rem] object-cover"
                  />
                </div>
                {images.length > 1 ? (
                  <div className="grid grid-cols-3 gap-3">
                    {images.slice(1, 4).map((image) => (
                      <div key={image.id} className="overflow-hidden rounded-2xl border border-[#e3d2ad] bg-white p-1.5 shadow-[0_14px_28px_-22px_rgba(166,124,28,0.55)]">
                        <img
                          src={image.url ?? ""}
                          alt={image.alt_text ?? product.name}
                          className="aspect-square w-full rounded-xl object-cover"
                        />
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
            )}
          </div>

          <div className="rounded-[2rem] border border-[#e3d2ad] bg-white p-6 shadow-[0_26px_54px_-34px_rgba(166,124,28,0.55)] sm:p-8">
            <div className="flex flex-wrap items-center gap-2">
              {product.category ? (
                <span className="inline-flex items-center rounded-full border border-[#cfe3d9] bg-[#e8f3ee] px-3 py-1 text-xs font-medium text-[#0b3d31] shadow-[0_8px_18px_-14px_rgba(200,175,130,0.6)]">
                  {product.category.name}
                </span>
              ) : null}
              {product.is_available === false ? (
                <span className="inline-flex items-center rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-bold text-red-600">
                  ناموجود
                </span>
              ) : null}
            </div>
            <h1 className="mt-4 text-2xl font-bold leading-[1.5] text-[#1c1917] sm:text-3xl">
              {product.name}
            </h1>

            {product.is_available === false ? (
              <div className="mt-5 rounded-2xl border border-red-200 bg-red-50 p-5">
                <p className="text-base font-bold text-red-600">به‌زودی موجود می‌شود</p>
              </div>
            ) : typeof product.final_price === "number" && product.final_price > 0 ? (
              <div className="mt-5 rounded-2xl border border-[#e3d2ad] bg-gradient-to-bl from-[#fffaf0] via-[#fdf6e8] to-[#f7ecd6] p-5 shadow-[0_18px_36px_-26px_rgba(200,175,130,0.55)]">
                <p className="text-xs text-[#8a7a5c]">قیمت نهایی بر اساس آخرین نرخ طلا</p>
                <p className="mt-1 text-xl font-bold text-[#0b3d31] sm:text-2xl">
                  {formatGoldPrice(product.final_price)}
                </p>
              </div>
            ) : null}

            <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {specs.map((spec) => (
                <div key={spec.label} className="rounded-xl border border-[#eadfc9] bg-[#fdfaf3] px-3.5 py-3 shadow-[0_10px_20px_-18px_rgba(166,124,28,0.6)]">
                  <dt className="text-[0.68rem] text-[#8a7a5c]">{spec.label}</dt>
                  <dd className="mt-1 text-xs font-semibold text-[#1c1917] sm:text-sm">{spec.value}</dd>
                </div>
              ))}
            </dl>

            {product.stone_description ? (
              <div className="mt-6">
                <h2 className="text-sm font-semibold text-[#1c1917]">توضیح سنگ</h2>
                <p className="mt-2 text-sm leading-8 text-[#57534e]">{product.stone_description}</p>
              </div>
            ) : null}

            {product.description ? (
              <div className="mt-6">
                <h2 className="text-sm font-semibold text-[#1c1917]">درباره این محصول</h2>
                <p className="mt-2 text-sm leading-8 text-[#57534e]">{product.description}</p>
              </div>
            ) : null}

            <div className="mt-7 rounded-2xl border border-[#cfe3d9] bg-gradient-to-bl from-[#f3faf6] via-[#edf6f1] to-[#e3f0e9] p-5 shadow-[0_18px_36px_-26px_rgba(200,175,130,0.55)]">
              <div className="flex items-start gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[#e0b455] via-[#c99a35] to-[#8a6417] text-white shadow-[0_10px_20px_-10px_rgba(166,124,28,0.9)]">
                  <Store className="size-5" />
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-[#0b3d31]">خرید حضوری</h2>
                  <p className="mt-1.5 text-xs leading-7 text-[#57534e]">
                    فروش اینترنتی ندارد. برای مشاهده و خرید این محصول به طلا و جواهری افتخاری مراجعه
                    حضوری کنید یا برای هماهنگی تماس بگیرید.
                  </p>

                  {address ? (
                    <p className="mt-3 flex items-start gap-2 text-xs leading-6 text-[#57534e]">
                      <MapPin className="mt-1 size-3.5 shrink-0 text-[#a67c1c]" />
                      <span>{address}</span>
                    </p>
                  ) : null}

                  {contacts.length > 0 ? (
                    <ul className="mt-3 space-y-1.5 text-xs">
                      {contacts.map((contact, index) => (
                        <li key={`${contact.phone_number}-${index}`} className="flex items-center gap-2">
                          <Phone className="size-3.5 shrink-0 text-[#a67c1c]" />
                          {contact.title ? <span className="text-[#78716c]">{contact.title}:</span> : null}
                          <a
                            href={telHref(contact.phone_number)}
                            dir="ltr"
                            className="font-medium text-[#1c1917] hover:text-[#a67c1c]"
                          >
                            {toPersianDigits(contact.phone_number)}
                          </a>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={`${base}/products`}
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-[#d9c08a] bg-white px-5 text-sm text-[#57534e] shadow-[0_12px_24px_-18px_rgba(166,124,28,0.6)] transition hover:border-[#0f6b52] hover:text-[#0b3d31]"
              >
                <ArrowLeft className="size-4 rotate-180" />
                همه محصولات
              </a>
              <a
                href={`${base}/contact`}
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-gradient-to-l from-[#c9962f] to-[#8a6417] px-5 text-sm font-medium text-white shadow-[0_16px_32px_-14px_rgba(166,124,28,0.95)] transition hover:brightness-105"
              >
                ارتباط با ما
              </a>
            </div>
          </div>
        </article>

        {related.length > 0 ? (
          <section className="mt-16">
            <div className="flex items-end justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-[#a67c1c]">پیشنهاد طلا و جواهری افتخاری</p>
                <h2 className="mt-1 text-xl font-bold sm:text-2xl">محصولات مشابه</h2>
              </div>
              <a
                href={`${base}/products`}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#a67c1c] hover:text-[#8a6417]"
              >
                مشاهده همه
                <ArrowLeft className="size-4" />
              </a>
            </div>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} basePath={base} shop={site.shop} />
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </SiteShell>
  );
}
