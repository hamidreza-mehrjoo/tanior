"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  ArrowUpRight,
  FileText,
  FolderKanban,
  Gem,
  Globe,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  PlusCircle,
  UserRound,
  Wallet,
  X,
} from "lucide-react";

import { Logo } from "@/components/brand/logo";
import { useSession } from "@/components/providers/session-provider";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useApiData } from "@/hooks/use-api-data";
import type { Paginated, Store } from "@/lib/types";
import { cn } from "@/lib/utils";

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, loading, error, logout } = useSession();
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const { data: storesData } = useApiData<Paginated<Store>>("/stores?per_page=50");

  const hasGoldShop = (storesData?.data ?? []).some(
    (store) =>
      store.status === "active" &&
      (store.modules ?? []).some((module) => module.slug === "gold-shop" && module.is_active),
  );

  const items = [
    { label: "نمای کلی", href: "/dashboard", icon: LayoutDashboard },
    { label: "درخواست‌ها", href: "/dashboard/requests", icon: FileText },
    { label: "درخواست جدید", href: "/dashboard/requests/new", icon: PlusCircle },
    { label: "پروژه‌ها", href: "/dashboard/projects", icon: FolderKanban },
    { label: "وب‌سایت‌ها", href: "/dashboard/websites", icon: Globe },
    ...(hasGoldShop
      ? [{ label: "فروشگاه طلا", href: "/dashboard/gold-shop", icon: Gem }]
      : []),
    { label: "مالی", href: "/dashboard/finance", icon: Wallet },
    { label: "پروفایل من", href: "/dashboard/profile", icon: UserRound },
  ];

  const isActive = (href: string) =>
    href === "/dashboard" ? pathname === href : pathname === href || (href !== "/dashboard/requests" && pathname.startsWith(`${href}/`));

  const nav = (
    <nav aria-label="ناوبری پنل مشتری" className="space-y-1">
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          onClick={() => setOpen(false)}
          aria-current={isActive(item.href) ? "page" : undefined}
          className={cn(
            "flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm transition-colors",
            isActive(item.href)
              ? "bg-brand-soft font-medium text-primary"
              : "text-muted-foreground hover:bg-secondary hover:text-ink",
          )}
        >
          <item.icon className="size-4" aria-hidden="true" />
          {item.label}
        </Link>
      ))}
    </nav>
  );

  if (loading) {
    return (
      <div className="container-page space-y-4 py-10">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-40 w-full rounded-2xl" />
        <Skeleton className="h-40 w-full rounded-2xl" />
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="container-page py-16">
        <div className="mx-auto max-w-md space-y-4 rounded-2xl border border-border bg-card p-8 text-center">
          <h1 className="text-lg font-semibold text-ink">دسترسی به پنل ممکن نشد</h1>
          <p className="text-sm leading-7 text-muted-foreground">
            {error ?? "نشست شما معتبر نیست. دوباره وارد شوید."}
          </p>
          <Button asChild>
            <Link href="/login">ورود به حساب</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-background">
      <header className="border-b border-border bg-card/80 backdrop-blur lg:hidden">
        <div className="container-page flex h-16 items-center justify-between">
          <Logo href="/dashboard" />
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            className="grid size-10 place-items-center rounded-lg border border-border bg-card"
            aria-expanded={open}
            aria-label={open ? "بستن منوی پنل" : "باز کردن منوی پنل"}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
        {open ? <div className="container-page border-t border-border py-3">{nav}</div> : null}
      </header>

      <div className="container-page grid gap-6 py-8 lg:grid-cols-[15rem_1fr] lg:py-10">
        <aside className="hidden lg:block">
          <div className="sticky top-6 space-y-5">
            <div className="rounded-2xl border border-border bg-card p-4">
              <p className="text-xs text-muted-foreground">حساب مشتری</p>
              <p className="mt-1 text-sm font-semibold text-ink">{user.full_name}</p>
              <p className="mt-0.5 text-xs text-muted-foreground" dir="ltr">
                @{user.username}
              </p>
            </div>
            {nav}
            <div className="space-y-2 border-t border-border pt-4">
              <Link
                href="/"
                className="flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-ink"
              >
                <ArrowUpRight className="size-4" aria-hidden="true" />
                وب‌سایت تانیور
              </Link>
              <button
                type="button"
                onClick={() => {
                  setLoggingOut(true);
                  void logout().finally(() => setLoggingOut(false));
                }}
                disabled={loggingOut}
                className="flex w-full items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm text-rose-600 transition-colors hover:bg-rose-50 disabled:opacity-60"
              >
                {loggingOut ? (
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                ) : (
                  <LogOut className="size-4" aria-hidden="true" />
                )}
                خروج از حساب
              </button>
            </div>
          </div>
        </aside>

        <div className="min-w-0">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 lg:hidden">
            <p className="text-sm text-muted-foreground">
              خوش آمدید، <span className="font-medium text-ink">{user.full_name}</span>
            </p>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => void logout()}
              disabled={loggingOut}
            >
              <LogOut className="size-4" aria-hidden="true" />
              خروج
            </Button>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
