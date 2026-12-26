import { getSiteData } from "@/lib/site";
import { SiteShell } from "@/components/SiteShell";
import { ProductCard } from "@/components/ProductCard";
import { ArrowLeft, Gem, ShieldCheck } from "@/components/Icons";
import { toPersianDigits } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function ProductsPage({
  searchParams,
}: {
  searchParams?: Record<string, string>;
}) {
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
  const products = site.products ?? [];
  const categories = site.categories ?? [];
  const activeSlug = searchParams?.category ?? "";
  const activeCategory = categories.find((category) => category.slug === activeSlug) ?? null;
  const filtered = activeCategory
    ? products.filter(
        (product) =>
          product.category?.slug === activeCategory.slug || product.category_id === activeCategory.id,
      )
    : products;

  const chips: { key: string; label: string; count: number; href: string }[] = [
    { key: "", label: "همه محصولات", count: products.length, href: `${base}/products` },
    ...categories.map((category) => ({
      key: category.slug,
      label: category.name,
      count: category.products_count,
      href: `${base}/products?category=${category.slug}`,
    })),
  ];

  const heroImage = `${base}/images/hero-products.jpg`;

  return (
    <SiteShell site={site} active="products">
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
          <p className="text-xs font-medium text-[#e8c97a]">گنجینه محصولات</p>
          <h1 className="mt-2 w-full text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl">محصولات طلا و جواهری افتخاری</h1>
          <p className="mt-4 max-w-2xl text-sm leading-8 text-[#dbe7de]">
            محصولات طلا و جواهری افتخاری را ببینید. برای مشاهده مشخصات کامل هر قطعه روی آن کلیک کنید.
            خرید به‌صورت مراجعه حضوری است.
          </p>
          <span className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-[#cfe3d9]/40 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-white backdrop-blur">
            <ShieldCheck className="size-3.5" />
            مراجعه حضوری • بدون فروش اینترنتی
          </span>
        </div>
      </section>
      <section className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
        <div className="-mx-1 flex flex-nowrap gap-2 overflow-x-auto px-1 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {chips.map((chip) => {
            const active = (activeCategory?.slug ?? "") === chip.key;
            return (
              <a
                key={chip.key || "all"}
                href={chip.href}
                aria-current={active ? "page" : undefined}
                className={
                  active
                    ? "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#a67c1c] bg-gradient-to-l from-[#c9962f] to-[#8a6417] px-4 py-2 text-xs font-medium text-white shadow-[0_14px_26px_-12px_rgba(138,100,23,0.95)]"
                    : "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#d9c08a] bg-white px-4 py-2 text-xs font-medium text-[#57534e] shadow-[0_10px_22px_-18px_rgba(166,124,28,0.7)] transition-colors hover:border-[#0f6b52] hover:text-[#0b3d31]"
                }
              >
                {chip.label}
                <span
                  className={
                    active
                      ? "rounded-full bg-white/20 px-1.5 py-0.5 text-[0.65rem]"
                      : "rounded-full bg-[#e8f3ee] px-1.5 py-0.5 text-[0.65rem] font-medium text-[#0b3d31]"
                  }
                >
                  {toPersianDigits(chip.count)}
                </span>
              </a>
            );
          })}
        </div>

        <p className="mt-5 text-xs text-[#8a7a5c]">
          {toPersianDigits(filtered.length)} محصول نمایش داده می‌شود
        </p>

        {filtered.length === 0 ? (
          <div className="mt-8 rounded-3xl border border-dashed border-[#d9c08a] bg-white/80 px-6 py-16 text-center shadow-[0_20px_44px_-34px_rgba(166,124,28,0.5)]">
            <span className="mx-auto grid size-12 place-items-center rounded-full bg-[#f5ecd9] text-[#b08a3e]">
              <Gem className="size-5" />
            </span>
            <p className="mt-4 text-sm font-medium text-[#1c1917]">
              {products.length === 0
                ? "هنوز محصولی در طلا و جواهری افتخاری ثبت نشده است."
                : "محصولی در این دسته‌بندی پیدا نشد."}
            </p>
            {products.length > 0 ? (
              <a
                href={`${base}/products`}
                className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-[#a67c1c] hover:underline"
              >
                مشاهده همه محصولات
                <ArrowLeft className="size-3.5" />
              </a>
            ) : null}
          </div>
        ) : (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((product) => (
              <ProductCard key={product.id} product={product} basePath={base} shop={site.shop} />
            ))}
          </div>
        )}
      </section>
    </SiteShell>
  );
}
