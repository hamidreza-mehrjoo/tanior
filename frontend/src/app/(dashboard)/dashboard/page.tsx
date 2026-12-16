"use client";

import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Clock3,
  FileText,
  FolderKanban,
  Globe,
  PlusCircle,
  Sparkles,
  Timer,
  UserRound,
} from "lucide-react";

import { useSession } from "@/components/providers/session-provider";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorBlock, LoadingBlock } from "@/components/shared/loading-block";
import { StatCard } from "@/components/shared/stat-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { useApiData } from "@/hooks/use-api-data";
import { formatDate, toPersianDigits } from "@/lib/format";
import type { CustomerDashboardSummary } from "@/lib/types";

export default function DashboardPage() {
  const { user } = useSession();
  const { data, loading, error, reload } = useApiData<CustomerDashboardSummary>("/dashboard");
  const stats = data?.data.stats;
  const recent = data?.data.recent_requests ?? [];

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-2xl bg-ink p-6 text-white sm:p-8">
        <div className="absolute inset-0 bg-grid opacity-[0.16]" aria-hidden="true" />
        <div className="absolute -top-16 left-10 size-48 rounded-full bg-[#2f5bff]/30 blur-[90px]" aria-hidden="true" />
        <div className="relative flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[0.7rem] text-white/70">
              <Sparkles className="size-3 text-aqua" aria-hidden="true" />
              پنل مشتری تانیور
            </span>
            <h1 className="mt-4 text-2xl leading-[1.5] font-bold">
              خوش آمدید، {user?.first_name} عزیز
            </h1>
            <p className="mt-2 max-w-lg text-sm leading-7 text-white/60">
              وضعیت درخواست‌های خود را اینجا ببینید و درخواست جدیدی ثبت کنید.
            </p>
          </div>
          <Button asChild variant="light">
            <Link href="/dashboard/requests/new">
              <PlusCircle className="size-4" aria-hidden="true" />
              ثبت درخواست جدید
            </Link>
          </Button>
        </div>
      </section>

      {loading ? (
        <LoadingBlock label="در حال دریافت خلاصه حساب…" />
      ) : error ? (
        <ErrorBlock message={error} onRetry={reload} />
      ) : (
        <>
          <section aria-label="آمار درخواست‌ها" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            <StatCard label="کل درخواست‌ها" value={stats?.total ?? 0} icon={FileText} tone="brand" />
            <StatCard label="در انتظار بررسی" value={stats?.pending_review ?? 0} icon={Clock3} tone="amber" />
            <StatCard label="در جریان" value={stats?.active ?? 0} icon={Timer} tone="sky" />
            <StatCard label="تأیید شده" value={stats?.approved ?? 0} icon={CheckCircle2} tone="emerald" />
            <StatCard label="پروژه‌ها" value={stats?.projects ?? 0} icon={FolderKanban} tone="slate" />
            <StatCard label="وب‌سایت‌ها" value={stats?.stores ?? 0} icon={Globe} tone="rose" />
          </section>

          <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
            <section aria-labelledby="recent-title" className="rounded-2xl border border-border bg-card">
              <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
                <h2 id="recent-title" className="text-sm font-semibold text-ink">
                  آخرین درخواست‌ها
                </h2>
                <Link
                  href="/dashboard/requests"
                  className="flex items-center gap-1 text-xs text-primary hover:underline"
                >
                  همه درخواست‌ها
                  <ArrowLeft className="size-3.5" aria-hidden="true" />
                </Link>
              </div>

              {recent.length === 0 ? (
                <div className="p-5">
                  <EmptyState
                    icon={FileText}
                    title="هنوز درخواستی ثبت نکرده‌اید"
                    description="اولین درخواست خود را ثبت کنید تا کارشناسان تانیور آن را بررسی کنند."
                    action={
                      <Button asChild>
                        <Link href="/dashboard/requests/new">ثبت درخواست جدید</Link>
                      </Button>
                    }
                  />
                </div>
              ) : (
                <ul className="divide-y divide-border">
                  {recent.map((item) => (
                    <li key={item.id}>
                      <Link
                        href={`/dashboard/requests/${item.id}`}
                        className="flex items-center justify-between gap-3 px-5 py-4 transition-colors hover:bg-muted/40"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-ink">
                            {item.site_title ?? item.business_name ?? item.type_label}
                          </p>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {item.type_label} — {formatDate(item.submitted_at)}
                          </p>
                        </div>
                        <StatusBadge status={item.status} label={item.status_label} />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section aria-labelledby="profile-title" className="rounded-2xl border border-border bg-card p-5">
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-xl bg-brand-soft text-primary">
                  <UserRound className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 id="profile-title" className="text-sm font-semibold text-ink">
                    اطلاعات حساب
                  </h2>
                  <p className="text-xs text-muted-foreground">پروفایل مشتری شما</p>
                </div>
              </div>
              <dl className="mt-5 space-y-3 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">نام و نام خانوادگی</dt>
                  <dd className="font-medium text-ink">{user?.full_name}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">نام کاربری</dt>
                  <dd className="font-medium text-ink" dir="ltr">
                    {user?.username}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">موبایل</dt>
                  <dd className="font-medium text-ink" dir="ltr">
                    {user?.mobile}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">ایمیل</dt>
                  <dd className="font-medium text-ink" dir="ltr">
                    {user?.email ?? "ثبت نشده"}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">تاریخ عضویت</dt>
                  <dd className="font-medium text-ink">{formatDate(user?.created_at)}</dd>
                </div>
              </dl>
              <Button asChild variant="outline" className="mt-5 w-full">
                <Link href="/dashboard/profile">ویرایش پروفایل</Link>
              </Button>
              <p className="mt-4 text-center text-[0.7rem] text-muted-foreground">
                {toPersianDigits(stats?.active ?? 0)} درخواست در جریان و {toPersianDigits(stats?.approved ?? 0)} درخواست تأییدشده دارید.
              </p>
            </section>
          </div>
        </>
      )}
    </div>
  );
}
