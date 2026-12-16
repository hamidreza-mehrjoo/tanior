"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Gem, Package, Settings, Tags } from "lucide-react";

import { GoldShopPage } from "@/components/gold-shop/gold-shop-page";
import { useApiData } from "@/hooks/use-api-data";
import { toPersianDigits } from "@/lib/format";
import type { GoldProduct, Paginated, Store } from "@/lib/types";

export default function GoldShopOverviewPage() {
  const params = useParams<{ storeId: string }>();

  return (
    <GoldShopPage
      storeId={params.storeId}
      active="overview"
      title="نمای کلی فروشگاه طلا"
      description="خلاصه وضعیت محصولات و دسته‌بندی‌های این وب‌سایت."
    >
      <OverviewContent storeId={params.storeId} />
    </GoldShopPage>
  );
}

function OverviewContent({ storeId }: { storeId: string }) {
  const products = useApiData<Paginated<GoldProduct>>(
    `/stores/${storeId}/gold-shop/products?per_page=1`,
  );
  const categories = useApiData<Paginated<{ id: number }>>(
    `/stores/${storeId}/gold-shop/categories?per_page=1`,
  );
  const stores = useApiData<Paginated<Store>>("/stores?per_page=50");

  const store = (stores.data?.data ?? []).find((item) => String(item.id) === storeId);
  const shopModule = store?.modules?.find((item) => item.slug === "gold-shop");

  const cards = [
    {
      title: "دسته‌بندی‌ها",
      value: categories.data?.meta.total ?? 0,
      href: `/dashboard/gold-shop/${storeId}/categories`,
      icon: Tags,
      description: "دسته‌بندی‌های اصلی و زیرمجموعه‌ها",
    },
    {
      title: "محصولات",
      value: products.data?.meta.total ?? 0,
      href: `/dashboard/gold-shop/${storeId}/products`,
      icon: Package,
      description: "محصولات طلا، وزن، عیار و اجرت",
    },
    {
      title: "تنظیمات",
      value: null,
      href: `/dashboard/gold-shop/${storeId}/settings`,
      icon: Settings,
      description: "نام نمایشی، واحد پول و نمایش مشخصات محصول",
    },
  ];

  return (
    <div className="space-y-5">
      <section className="rounded-2xl border border-border bg-card p-5">
        <div className="flex flex-wrap items-center gap-2">
          <Gem className="size-4 text-primary" aria-hidden="true" />
          <h2 className="text-sm font-semibold text-ink">ماژول GoldShop</h2>
          <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs text-emerald-700">
            فعال روی {store?.name ?? "این وب‌سایت"}
          </span>
        </div>
        <p className="mt-2 text-sm leading-7 text-muted-foreground">
          این ماژول به‌صورت مستقل برای هر وب‌سایت فعال می‌شود. همه محصولات، دسته‌بندی‌ها و تنظیمات
          این صفحه فقط متعلق به همین وب‌سایت است.
        </p>
        <p className="mt-2 text-xs text-muted-foreground">
          نسخه نصب‌شده: {toPersianDigits(shopModule?.version ?? "—")}
        </p>
      </section>

      <div className="grid gap-4 md:grid-cols-3">
        {cards.map((card) => (
          <Link
            key={card.title}
            href={card.href}
            className="group rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary/40"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="grid size-10 place-items-center rounded-xl bg-brand-soft text-primary">
                <card.icon className="size-5" aria-hidden="true" />
              </span>
              {card.value !== null ? (
                <span className="text-2xl font-bold text-ink">
                  {toPersianDigits(card.value)}
                </span>
              ) : null}
            </div>
            <h3 className="mt-4 text-sm font-semibold text-ink group-hover:text-primary">
              {card.title}
            </h3>
            <p className="mt-1 text-xs leading-6 text-muted-foreground">{card.description}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
