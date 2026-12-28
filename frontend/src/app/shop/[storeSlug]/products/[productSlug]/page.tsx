import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ChevronLeft, Gem } from "lucide-react";

import { StorefrontShell } from "@/components/storefront/storefront-shell";
import { toPersianDigits } from "@/lib/format";
import { fetchStorefrontProduct } from "@/lib/storefront";
import {
  formatPurity,
  formatWeight,
  formatWorkmanship,
  formatGoldPrice,
} from "@/lib/storefront-format";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ storeSlug: string; productSlug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { storeSlug, productSlug } = await params;
  const detail = await fetchStorefrontProduct(storeSlug, productSlug);
  if (!detail) return { title: "محصول پیدا نشد" };
  return {
    title: `${detail.product.name} | ${detail.shop.display_name ?? detail.store.name}`,
    description: detail.product.description ?? `جزئیات محصول ${detail.product.name}`,
  };
}

export default async function StorefrontProductPage({ params }: PageProps) {
  const { storeSlug, productSlug } = await params;
  const detail = await fetchStorefrontProduct(storeSlug, productSlug);
  if (!detail) notFound();

  const { store, shop, product } = detail;
  const shopName = shop.display_name ?? store.name;
  const images = product.images.filter((image) => image.url);
  const primaryImage = images.find((image) => image.is_primary) ?? images[0];

  const specs: { label: string; value: string }[] = [
    { label: "عیار", value: formatPurity(product.purity) },
  ];
  if (product.product_code) {
    specs.push({ label: "کد محصول", value: toPersianDigits(product.product_code) });
  }
  if (product.weight) {
    specs.push({ label: "وزن", value: formatWeight(product.weight) });
  }
  if (product.workmanship_type && product.workmanship_value) {
    specs.push({
      label: "اجرت",
      value: formatWorkmanship(product.workmanship_type, product.workmanship_value, shop.currency),
    });
  }
  if (product.category) {
    specs.push({ label: "دسته‌بندی", value: product.category.name });
  }

  return (
    <StorefrontShell shopName={shopName} storeSlug={store.slug}>
      <div className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8 lg:py-14">
        <nav aria-label="مسیر صفحه" className="flex flex-wrap items-center gap-1.5 text-xs text-[#78716c]">
          <Link href={`/shop/${store.slug}`} className="transition-colors hover:text-[#8a6417]">
            {shopName}
          </Link>
          <ChevronLeft className="size-3.5 rotate-180" aria-hidden="true" />
          <Link
            href={`/shop/${store.slug}#products`}
            className="transition-colors hover:text-[#8a6417]"
          >
            محصولات
          </Link>
          <ChevronLeft className="size-3.5 rotate-180" aria-hidden="true" />
          <span className="text-[#1c1917]">{product.name}</span>
        </nav>

        <div className="mt-6 grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
          <div className="space-y-4">
            <div className="relative aspect-square overflow-hidden rounded-[2rem] border border-[#eadfc9] bg-gradient-to-br from-[#f6ecd8] via-[#fbf5e8] to-[#efe0c2] shadow-[0_30px_60px_-42px_rgba(120,90,30,0.5)]">
              {primaryImage?.url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={primaryImage.url}
                  alt={primaryImage.alt_text ?? product.name}
                  className="size-full object-cover"
                />
              ) : (
                <div className="grid size-full place-items-center">
                  <Gem className="size-20 text-[#c9a75f]/55" aria-hidden="true" />
                </div>
              )}
              {product.category ? (
                <span className="absolute top-4 right-4 rounded-full bg-white/90 px-3.5 py-1.5 text-xs font-medium text-[#8a6a2a] shadow-sm">
                  {product.category.name}
                </span>
              ) : null}
            </div>

            {images.length > 1 ? (
              <div className="grid grid-cols-4 gap-3">
                {images.map((image) => (
                  <div
                    key={image.id}
                    className="aspect-square overflow-hidden rounded-2xl border border-[#eadfc9] bg-[#f7efdf]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={image.url ?? ""}
                      alt={image.alt_text ?? product.name}
                      className="size-full object-cover"
                    />
                  </div>
                ))}
              </div>
            ) : null}
          </div>

          <div className="lg:sticky lg:top-24">
            {product.is_available === false ? (
              <span className="mb-3 inline-flex items-center rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-bold text-red-600">
                ناموجود
              </span>
            ) : null}
            <h1 className="text-2xl leading-[1.5] font-bold text-[#1c1917] sm:text-3xl">
              {product.name}
            </h1>

            {product.is_available === false ? (
              <div className="mt-5 rounded-2xl border border-red-200 bg-red-50 p-4">
                <p className="text-base font-bold text-red-600">به‌زودی موجود می‌شود</p>
              </div>
            ) : typeof product.final_price === "number" && product.final_price > 0 ? (
              <div className="mt-5 rounded-2xl border border-[#e7dcc6] bg-gradient-to-bl from-[#fffaf0] via-[#fdf6e8] to-[#f7ecd6] p-4">
                <p className="text-xs text-[#8a7a5c]">قیمت نهایی بر اساس آخرین نرخ طلا</p>
                <p className="mt-1 text-xl font-bold text-[#8a6417]">
                  {formatGoldPrice(product.final_price)}
                </p>
              </div>
            ) : null}

            {product.description ? (
              <p className="mt-4 text-sm leading-8 text-[#57534e]">{product.description}</p>
            ) : null}

            <section
              aria-labelledby="product-specs"
              className="mt-7 rounded-3xl border border-[#eadfc9] bg-white p-5 shadow-[0_18px_40px_-34px_rgba(120,90,30,0.45)] sm:p-6"
            >
              <h2 id="product-specs" className="text-sm font-bold text-[#1c1917]">
                مشخصات محصول
              </h2>
              <dl className="mt-4 divide-y divide-[#f0e8d8] text-sm">
                {specs.map((spec) => (
                  <div
                    key={spec.label}
                    className="flex items-center justify-between gap-4 py-3"
                  >
                    <dt className="text-[#8a7a5c]">{spec.label}</dt>
                    <dd className="text-left font-medium text-[#1c1917]">{spec.value}</dd>
                  </div>
                ))}
              </dl>

              {product.stone_description ? (
                <div className="mt-4 rounded-2xl bg-[#faf4e8] p-4">
                  <p className="text-xs font-medium text-[#8a6a2a]">توضیح سنگ</p>
                  <p className="mt-1.5 text-xs leading-6 text-[#57534e]">
                    {product.stone_description}
                  </p>
                </div>
              ) : null}
            </section>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href={`/shop/${store.slug}#products`}
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-gradient-to-l from-[#b8862b] to-[#8a6417] px-5 text-sm font-medium text-white shadow-[0_14px_30px_-16px_rgba(138,100,23,0.9)] transition hover:brightness-105"
              >
                <ArrowRight className="size-4" aria-hidden="true" />
                بازگشت به محصولات
              </Link>
              <Link
                href={`/shop/${store.slug}`}
                className="inline-flex h-11 items-center rounded-xl border border-[#e3d2ad] bg-white px-5 text-sm text-[#57534e] transition-colors hover:border-[#c9a75f] hover:text-[#8a6417]"
              >
                صفحه اصلی فروشگاه
              </Link>
            </div>
          </div>
        </div>
      </div>
    </StorefrontShell>
  );
}
