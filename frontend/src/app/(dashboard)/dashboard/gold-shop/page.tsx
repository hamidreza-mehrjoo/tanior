"use client";

import Link from "next/link";
import { Gem } from "lucide-react";

import { EmptyState } from "@/components/shared/empty-state";
import { ErrorBlock, LoadingBlock } from "@/components/shared/loading-block";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useApiData } from "@/hooks/use-api-data";
import { toPersianDigits } from "@/lib/format";
import type { Paginated, Store } from "@/lib/types";

export default function GoldShopIndexPage() {
  const { data, loading, error, reload } = useApiData<Paginated<Store>>(
    "/stores?per_page=50",
  );

  const stores = (data?.data ?? []).filter(
    (store) =>
      store.status === "active" &&
      (store.modules ?? []).some((module) => module.slug === "gold-shop" && module.is_active),
  );

  return (
    <div className="space-y-5">
      <header>
        <h1 className="flex items-center gap-2 text-xl font-bold text-ink">
          <Gem className="size-5 text-primary" aria-hidden="true" />
          فروشگاه طلای من
        </h1>
        <p className="mt-1 text-sm leading-7 text-muted-foreground">
          ماژول GoldShop برای هر وب‌سایت جداگانه فعال می‌شود. وب‌سایت موردنظر را انتخاب کنید تا
          دسته‌بندی‌ها، محصولات، تصاویر و تنظیمات همان فروشگاه را مدیریت کنید.
        </p>
      </header>

      {loading ? (
        <LoadingBlock label="در حال دریافت وب‌سایت‌ها…" />
      ) : error ? (
        <ErrorBlock message={error} onRetry={reload} />
      ) : stores.length === 0 ? (
        <EmptyState
          icon={Gem}
          title="هنوز فروشگاه طلای فعالی ندارید"
          description="برای فعال‌سازی ماژول GoldShop روی وب‌سایت خود، با پشتیبانی تانیور تماس بگیرید. بعد از فعال‌سازی، وب‌سایت شما در این بخش نمایش داده می‌شود."
          action={
            <Button asChild variant="outline" size="sm">
              <Link href="/dashboard/websites">مشاهده وب‌سایت‌های من</Link>
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {stores.map((store) => {
            const shopModule = store.modules?.find((item) => item.slug === "gold-shop");
            return (
              <article
                key={store.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-5"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-base font-semibold text-ink">{store.name}</h2>
                    <Badge variant="success">GoldShop فعال</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground" dir="ltr">
                    {store.primary_domain ?? store.slug}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    نسخه ماژول: {toPersianDigits(shopModule?.version ?? "—")}
                  </p>
                </div>
                <Button asChild className="w-full">
                  <Link href={`/dashboard/gold-shop/${store.id}`}>مدیریت فروشگاه طلا</Link>
                </Button>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
