import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BadgeCheck, Gem, ShieldCheck, Sparkles } from "lucide-react";

import { StorefrontCatalog } from "@/components/storefront/storefront-catalog";
import { StorefrontShell } from "@/components/storefront/storefront-shell";
import { toPersianDigits } from "@/lib/format";
import { fetchStorefront } from "@/lib/storefront";
import { formatPurity } from "@/lib/storefront-format";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ storeSlug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { storeSlug } = await params;
  const data = await fetchStorefront(storeSlug);
  if (!data) return { title: "فروشگاه پیدا نشد" };
  const name = data.shop.display_name ?? data.store.name;
  return {
    title: `${name} | فروشگاه معرفی`,
    description: `محصولات طلا و جواهر ${name} را با مشخصات کامل عیار، وزن و اجرت ببینید.`,
  };
}

const features = [
  {
    icon: BadgeCheck,
    title: "عیار شفاف",
    text: "عیار هر قطعه در مشخصات محصول به‌روشنی درج شده است.",
  },
  {
    icon: ShieldCheck,
    title: "جزئیات کامل",
    text: "وزن، اجرت و توضیح سنگ هر محصول را قبل از انتخاب ببینید.",
  },
  {
    icon: Gem,
    title: "انتخاب آگاهانه",
    text: "محصولات را بر اساس دسته‌بندی و نام جست‌وجو و مقایسه کنید.",
  },
];

export default async function StorefrontPage({ params }: PageProps) {
  const { storeSlug } = await params;
  const data = await fetchStorefront(storeSlug);
  if (!data) notFound();

  const { store, shop, categories, products } = data;
  const shopName = shop.display_name ?? store.name;

  return (
    <StorefrontShell shopName={shopName} storeSlug={store.slug}>
      <section className="relative overflow-hidden border-b border-[#eadfc9] bg-gradient-to-bl from-[#fffaf0] via-[#fbf4e4] to-[#f2e6cf]">
        <div
          className="pointer-events-none absolute -top-24 left-1/4 size-80 rounded-full bg-[#e8c97a]/25 blur-[90px]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-32 right-0 size-96 rounded-full bg-[#d9b05a]/20 blur-[110px]"
          aria-hidden="true"
        />

        <div className="relative mx-auto grid w-full max-w-6xl gap-12 px-5 py-16 sm:px-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:py-20">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-[#e3d2ad] bg-white/70 px-3.5 py-1.5 text-xs text-[#8a6a2a]">
              <Sparkles className="size-3.5" aria-hidden="true" />
              فروشگاه معرفی طلا و جواهر
            </span>

            <h1 className="mt-5 text-3xl leading-[1.4] font-bold text-[#1c1917] sm:text-4xl sm:leading-[1.35]">
              {shopName}
              <span className="mt-2 block text-lg font-medium text-[#a67c1c] sm:text-xl">
                درخشش ماندگار، انتخابی با اطمینان
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-sm leading-8 text-[#57534e]">
              مجموعه محصولات طلا و جواهر {shopName} را با مشخصات کامل — عیار، وزن و اجرت —
              ببینید. برای مشاهده جزئیات هر قطعه روی آن کلیک کنید.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href="#products"
                className="inline-flex h-12 items-center gap-2 rounded-xl bg-gradient-to-l from-[#b8862b] to-[#8a6417] px-6 text-sm font-medium text-white shadow-[0_14px_30px_-14px_rgba(138,100,23,0.9)] transition hover:brightness-105"
              >
                مشاهده محصولات
                <ArrowLeft className="size-4" aria-hidden="true" />
              </Link>
              {shop.default_purity ? (
                <span className="inline-flex h-12 items-center gap-2 rounded-xl border border-[#e3d2ad] bg-white/70 px-5 text-sm text-[#57534e]">
                  عیار پیش‌فرض:
                  <strong className="text-[#8a6a2a]">
                    {formatPurity(shop.default_purity)}
                  </strong>
                </span>
              ) : null}
            </div>

            <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-[#e3d2ad]/70 pt-6 text-sm">
              <div>
                <dt className="text-xs text-[#8a7a5c]">محصولات</dt>
                <dd className="mt-1 text-lg font-bold text-[#1c1917]">
                  {toPersianDigits(products.length)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#8a7a5c]">دسته‌بندی‌ها</dt>
                <dd className="mt-1 text-lg font-bold text-[#1c1917]">
                  {toPersianDigits(categories.length)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#8a7a5c]">عیار پیش‌فرض</dt>
                <dd className="mt-1 text-sm font-bold text-[#1c1917]">
                  {shop.default_purity ? formatPurity(shop.default_purity) : "—"}
                </dd>
              </div>
            </dl>
          </div>

          <div className="relative mx-auto w-full max-w-md">
            <div
              className="absolute inset-6 rounded-full border border-[#d9bf86]/50"
              aria-hidden="true"
            />
            <div
              className="absolute inset-12 rounded-full border border-dashed border-[#d9bf86]/60"
              aria-hidden="true"
            />
            <div className="relative grid aspect-square place-items-center rounded-[2.5rem] border border-[#eadfc9] bg-gradient-to-br from-white via-[#fbf4e4] to-[#f0e0bf] shadow-[0_30px_60px_-40px_rgba(120,90,30,0.55)]">
              <div className="text-center">
                <span className="mx-auto grid size-20 place-items-center rounded-full bg-gradient-to-br from-[#d4a94a] to-[#a67c1c] text-white shadow-[0_18px_36px_-18px_rgba(166,124,28,0.9)]">
                  <Gem className="size-9" aria-hidden="true" />
                </span>
                <p className="mt-5 text-lg font-bold text-[#1c1917]">{shopName}</p>
                <p className="mt-1 text-xs tracking-[0.2em] text-[#9a7b3a]">GOLD GALLERY</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-5 py-12 sm:px-8">
        <div className="grid gap-4 sm:grid-cols-3">
          {features.map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-[#eadfc9] bg-white/80 p-5"
            >
              <span className="grid size-10 place-items-center rounded-xl bg-[#f7efdf] text-[#a67c1c]">
                <item.icon className="size-5" aria-hidden="true" />
              </span>
              <h2 className="mt-4 text-sm font-semibold text-[#1c1917]">{item.title}</h2>
              <p className="mt-1.5 text-xs leading-6 text-[#78716c]">{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-5 pb-20 sm:px-8">
        <StorefrontCatalog
          storeSlug={store.slug}
          shop={shop}
          categories={categories}
          products={products}
        />
      </section>
    </StorefrontShell>
  );
}
