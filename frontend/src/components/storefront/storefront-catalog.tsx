"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ChevronLeft, Gem, Search } from "lucide-react";

import { toPersianDigits } from "@/lib/format";
import {
  formatPurity,
  formatWeight,
  formatWorkmanship,
} from "@/lib/storefront-format";
import type {
  StorefrontCategory,
  StorefrontProduct,
  StorefrontShop,
} from "@/lib/types";
import { cn } from "@/lib/utils";

function SpecChip({ label, value }: { label: string; value: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-[#f7f1e4] px-2.5 py-1 text-[#6b5a3a]">
      <span className="text-[#a8977a]">{label}:</span>
      <span className="font-medium">{value}</span>
    </span>
  );
}

export function StorefrontCatalog({
  storeSlug,
  shop,
  categories,
  products,
}: {
  storeSlug: string;
  shop: StorefrontShop;
  categories: StorefrontCategory[];
  products: StorefrontProduct[];
}) {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<number | "all">("all");

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return products.filter((product) => {
      if (activeCategory !== "all" && product.category_id !== activeCategory) {
        return false;
      }
      if (!needle) return true;
      const haystack = [
        product.name,
        product.slug,
        product.description ?? "",
        product.product_code ?? "",
        product.stone_description ?? "",
        product.category?.name ?? "",
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(needle);
    });
  }, [products, query, activeCategory]);

  const chips: { key: number | "all"; label: string; count: number }[] = [
    { key: "all", label: "همه محصولات", count: products.length },
    ...categories.map((category) => ({
      key: category.id,
      label: category.name,
      count: category.products_count,
    })),
  ];

  return (
    <div id="products" className="scroll-mt-24">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-[#a67c1c]">گنجینه محصولات</p>
          <h2 className="mt-1 text-2xl font-bold text-[#1c1917] sm:text-3xl">
            محصولات فروشگاه
          </h2>
        </div>
        <div className="relative w-full sm:w-72">
          <Search
            className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-[#a8a29e]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="جست‌وجو در محصولات…"
            aria-label="جست‌وجو در محصولات"
            className="h-11 w-full rounded-full border border-[#e7dcc6] bg-white pr-10 pl-4 text-sm text-[#1c1917] outline-none transition placeholder:text-[#a8a29e] focus:border-[#c9a75f] focus:ring-2 focus:ring-[#c9a75f]/20"
          />
        </div>
      </div>

      <div id="categories" className="mt-6 flex scroll-mt-24 flex-wrap gap-2">
        {chips.map((chip) => {
          const active = activeCategory === chip.key;
          return (
            <button
              key={String(chip.key)}
              type="button"
              onClick={() => setActiveCategory(chip.key)}
              aria-pressed={active}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-medium transition-colors",
                active
                  ? "border-[#a67c1c] bg-[#a67c1c] text-white shadow-[0_10px_22px_-14px_rgba(166,124,28,0.9)]"
                  : "border-[#e7dcc6] bg-white text-[#57534e] hover:border-[#c9a75f] hover:text-[#8a6417]",
              )}
            >
              {chip.label}
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-[0.65rem]",
                  active ? "bg-white/20 text-white" : "bg-[#f4ecdc] text-[#8a6a2a]",
                )}
              >
                {toPersianDigits(chip.count)}
              </span>
            </button>
          );
        })}
      </div>

      <p className="mt-5 text-xs text-[#78716c]" aria-live="polite">
        {toPersianDigits(filtered.length)} محصول نمایش داده می‌شود
      </p>

      {filtered.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-dashed border-[#e0d2b7] bg-white/70 px-6 py-16 text-center">
          <span className="mx-auto grid size-12 place-items-center rounded-full bg-[#f5ecd9] text-[#b08a3e]">
            <Gem className="size-5" aria-hidden="true" />
          </span>
          <p className="mt-4 text-sm font-medium text-[#1c1917]">
            {products.length === 0 ? "هنوز محصولی در این فروشگاه ثبت نشده است." : "محصولی با این فیلتر پیدا نشد."}
          </p>
          {products.length > 0 ? (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setActiveCategory("all");
              }}
              className="mt-3 text-xs font-medium text-[#a67c1c] hover:underline"
            >
              حذف فیلترها
            </button>
          ) : null}
        </div>
      ) : (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((product) => {
            const primaryImage =
              product.images.find((image) => image.is_primary) ?? product.images[0];
            return (
              <Link
                key={product.id}
                href={`/shop/${storeSlug}/products/${product.slug}`}
                className="group flex flex-col overflow-hidden rounded-3xl border border-[#eadfc9] bg-white shadow-[0_18px_40px_-32px_rgba(120,90,30,0.45)] transition duration-300 hover:-translate-y-1 hover:border-[#d9c39a] hover:shadow-[0_24px_48px_-28px_rgba(120,90,30,0.5)]"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-gradient-to-br from-[#f6ecd8] via-[#fbf5e8] to-[#efe0c2]">
                  {primaryImage?.url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={primaryImage.url}
                      alt={primaryImage.alt_text ?? product.name}
                      className="size-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="grid size-full place-items-center">
                      <Gem className="size-12 text-[#c9a75f]/60" aria-hidden="true" />
                    </div>
                  )}
                  {product.category ? (
                    <span className="absolute top-3 right-3 rounded-full bg-white/90 px-3 py-1 text-[0.68rem] font-medium text-[#8a6a2a] shadow-sm">
                      {product.category.name}
                    </span>
                  ) : null}
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <h3 className="text-base font-bold text-[#1c1917] transition-colors group-hover:text-[#a67c1c]">
                    {product.name}
                  </h3>
                  {product.description ? (
                    <p className="mt-2 line-clamp-2 text-xs leading-6 text-[#78716c]">
                      {product.description}
                    </p>
                  ) : null}

                  <div className="mt-4 flex flex-wrap gap-1.5 text-[0.68rem]">
                    <SpecChip label="عیار" value={formatPurity(product.purity)} />
                    {product.weight ? (
                      <SpecChip label="وزن" value={formatWeight(product.weight)} />
                    ) : null}
                    {product.workmanship_type && product.workmanship_value ? (
                      <SpecChip
                        label="اجرت"
                        value={formatWorkmanship(
                          product.workmanship_type,
                          product.workmanship_value,
                          shop.currency,
                        )}
                      />
                    ) : null}
                    {product.product_code ? (
                      <SpecChip label="کد" value={toPersianDigits(product.product_code)} />
                    ) : null}
                  </div>

                  <span className="mt-5 inline-flex items-center gap-1 text-xs font-medium text-[#a67c1c]">
                    مشاهده جزئیات
                    <ChevronLeft
                      className="size-3.5 transition-transform group-hover:-translate-x-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
