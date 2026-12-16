"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, Gem, LayoutDashboard, Package, Settings, Tags } from "lucide-react";

import { EmptyState } from "@/components/shared/empty-state";
import { ErrorBlock, LoadingBlock } from "@/components/shared/loading-block";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useApiData } from "@/hooks/use-api-data";
import { toPersianDigits } from "@/lib/format";
import type { Store } from "@/lib/types";
import { cn } from "@/lib/utils";

type GoldShopTab = "overview" | "categories" | "products" | "settings";

export function GoldShopPage({
  storeId,
  active,
  title,
  description,
  actions,
  children,
}: {
  storeId: string;
  active: GoldShopTab;
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  const { data, loading, error, reload } = useApiData<{ data: Store }>(
    `/stores/${storeId}`,
  );
  const store = data?.data;
  const goldShop = store?.modules?.find(
    (module) => module.slug === "gold-shop" && module.is_active,
  );
  const enabled = Boolean(store && store.status === "active" && goldShop);
  const base = `/dashboard/gold-shop/${storeId}`;

  const tabs: { key: GoldShopTab; label: string; href: string; icon: typeof Gem }[] = [
    { key: "overview", label: "نمای کلی", href: base, icon: LayoutDashboard },
    { key: "categories", label: "دسته‌بندی‌ها", href: `${base}/categories`, icon: Tags },
    { key: "products", label: "محصولات", href: `${base}/products`, icon: Package },
    { key: "settings", label: "تنظیمات", href: `${base}/settings`, icon: Settings },
  ];

  if (loading) {
    return <LoadingBlock label="در حال بررسی وضعیت فروشگاه طلا…" />;
  }

  if (error) {
    return (
      <div className="space-y-3">
        <ErrorBlock message={error} onRetry={reload} />
        <Button asChild variant="outline" size="sm">
          <Link href="/dashboard/gold-shop">بازگشت به فروشگاه‌های طلا</Link>
        </Button>
      </div>
    );
  }

  if (!store) {
    return (
      <EmptyState
        icon={Gem}
        title="وب‌سایت پیدا نشد"
        description="این وب‌سایت وجود ندارد یا به حساب شما دسترسی ندارد."
        action={
          <Button asChild variant="outline" size="sm">
            <Link href="/dashboard/gold-shop">بازگشت به فروشگاه‌های طلا</Link>
          </Button>
        }
      />
    );
  }

  if (!enabled) {
    return (
      <div className="space-y-4">
        <EmptyState
          icon={Gem}
          title="فروشگاه طلا برای این وب‌سایت فعال نیست"
          description="ماژول GoldShop برای این وب‌سایت اختصاص داده نشده، غیرفعال است یا خود وب‌سایت غیرفعال است. برای فعال‌سازی با پشتیبانی تانیور تماس بگیرید."
          action={
            <Button asChild variant="outline" size="sm">
              <Link href="/dashboard/gold-shop">انتخاب وب‌سایت دیگر</Link>
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <Link
        href="/dashboard/gold-shop"
        className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-ink"
      >
        <ArrowRight className="size-3.5" aria-hidden="true" />
        فروشگاه‌های طلای من
      </Link>

      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-bold text-ink">{title}</h1>
            <Badge variant="soft">
              <Gem className="size-3" aria-hidden="true" />
              {store.name}
            </Badge>
            <Badge variant="success">
              GoldShop v{toPersianDigits(goldShop?.version ?? "—")}
            </Badge>
          </div>
          {description ? (
            <p className="mt-1 max-w-2xl text-sm leading-7 text-muted-foreground">{description}</p>
          ) : null}
        </div>
        {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
      </header>

      <nav
        aria-label="بخش‌های فروشگاه طلا"
        className="flex flex-wrap gap-1 rounded-2xl border border-border bg-card p-1.5"
      >
        {tabs.map((tab) => (
          <Link
            key={tab.key}
            href={tab.href}
            aria-current={active === tab.key ? "page" : undefined}
            className={cn(
              "inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm transition-colors",
              active === tab.key
                ? "bg-brand-soft font-medium text-primary"
                : "text-muted-foreground hover:bg-secondary hover:text-ink",
            )}
          >
            <tab.icon className="size-4" aria-hidden="true" />
            {tab.label}
          </Link>
        ))}
      </nav>

      <div>{children}</div>
    </div>
  );
}
