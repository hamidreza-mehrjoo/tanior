"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  ArrowUpRight,
  ClipboardList,
  FolderKanban,
  Globe,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";

import { Logo } from "@/components/brand/logo";
import { useSession } from "@/components/providers/session-provider";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const items = [
  { label: "داشبورد", href: "/admin", icon: LayoutDashboard },
  { label: "مشتریان", href: "/admin/customers", icon: Users },
  { label: "درخواست‌ها", href: "/admin/requests", icon: ClipboardList },
  { label: "پروژه‌ها", href: "/admin/projects", icon: FolderKanban },
  { label: "وب‌سایت‌ها", href: "/admin/stores", icon: Globe },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, loading, error, logout } = useSession();
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const isActive = (href: string) =>
    href === "/admin" ? pathname === href : pathname.startsWith(href);

  if (loading) {
    return (
      <div className="min-h-dvh bg-background p-6">
        <div className="mx-auto max-w-6xl space-y-4">
          <Skeleton className="h-10 w-52" />
          <Skeleton className="h-40 w-full rounded-2xl" />
          <Skeleton className="h-64 w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-background px-5">
        <div className="w-full max-w-md space-y-4 rounded-2xl border border-border bg-card p-8 text-center">
          <h1 className="text-lg font-semibold text-ink">دسترسی به پنل مدیریت ممکن نشد</h1>
          <p className="text-sm leading-7 text-muted-foreground">
            {error ?? "نشست شما معتبر نیست. با حساب مدیر وارد شوید."}
          </p>
          <Button asChild>
            <Link href="/admin/login">ورود مدیران</Link>
          </Button>
        </div>
      </div>
    );
  }

  const navigation = (
    <nav aria-label="ناوبری پنل مدیریت" className="space-y-1">
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          onClick={() => setOpen(false)}
          aria-current={isActive(item.href) ? "page" : undefined}
          className={cn(
            "flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm transition-colors",
            isActive(item.href)
              ? "bg-white/10 font-medium text-white"
              : "text-white/55 hover:bg-white/5 hover:text-white",
          )}
        >
          <item.icon className="size-4" aria-hidden="true" />
          {item.label}
        </Link>
      ))}
    </nav>
  );

  return (
    <div className="min-h-dvh bg-background">
      <div className="mx-auto flex min-h-dvh max-w-[100rem]">
        <aside className="hidden w-64 shrink-0 flex-col justify-between border-e border-white/10 bg-ink p-5 lg:flex">
          <div className="space-y-6">
            <Logo variant="light" href="/admin" />
            <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3">
              <p className="flex items-center gap-1.5 text-[0.7rem] text-white/50">
                <ShieldCheck className="size-3.5 text-aqua" aria-hidden="true" />
                مدیر پلتفرم
              </p>
              <p className="mt-1.5 text-sm font-medium text-white">{user.full_name}</p>
              <p className="text-[0.7rem] text-white/40" dir="ltr">
                @{user.username}
              </p>
            </div>
            {navigation}
          </div>
          <div className="space-y-1 border-t border-white/10 pt-4">
            <Link
              href="/"
              className="flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm text-white/55 transition-colors hover:bg-white/5 hover:text-white"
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
              className="flex w-full items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm text-rose-300 transition-colors hover:bg-rose-500/10 disabled:opacity-60"
            >
              {loggingOut ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <LogOut className="size-4" aria-hidden="true" />
              )}
              خروج از پنل
            </button>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <header className="border-b border-border bg-card/80 backdrop-blur lg:hidden">
            <div className="flex h-16 items-center justify-between px-5">
              <Logo href="/admin" />
              <button
                type="button"
                onClick={() => setOpen((value) => !value)}
                className="grid size-10 place-items-center rounded-lg border border-border"
                aria-expanded={open}
                aria-label={open ? "بستن منوی مدیریت" : "باز کردن منوی مدیریت"}
              >
                {open ? <X className="size-5" /> : <Menu className="size-5" />}
              </button>
            </div>
            {open ? (
              <div className="space-y-3 border-t border-border px-5 py-4">
                <div className="rounded-xl bg-secondary p-3 text-sm">
                  <p className="font-medium text-ink">{user.full_name}</p>
                  <p className="text-xs text-muted-foreground" dir="ltr">
                    @{user.username}
                  </p>
                </div>
                {navigation}
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full text-rose-600"
                  onClick={() => void logout()}
                >
                  <LogOut className="size-4" aria-hidden="true" />
                  خروج از پنل
                </Button>
              </div>
            ) : null}
          </header>

          <main id="main" className="px-5 py-6 sm:px-8 lg:py-8">
            <div className="mx-auto max-w-6xl">{children}</div>
          </main>
        </div>
      </div>
    </div>
  );
}
