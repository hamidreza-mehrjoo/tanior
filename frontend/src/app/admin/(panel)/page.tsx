"use client";

import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  ClipboardList,
  Clock3,
  Eye,
  FolderKanban,
  Globe,
  Users,
} from "lucide-react";

import { ErrorBlock, LoadingBlock } from "@/components/shared/loading-block";
import { StatCard } from "@/components/shared/stat-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { useApiData } from "@/hooks/use-api-data";
import { formatDate } from "@/lib/format";
import type { AdminDashboardSummary } from "@/lib/types";

export default function AdminDashboardPage() {
  const { data, loading, error, reload } = useApiData<AdminDashboardSummary>("/admin/dashboard");
  const stats = data?.data.stats;

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-ink">داشبورد مدیریت</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            نمای کلی مشتریان و درخواست‌های پلتفرم تانیور.
          </p>
        </div>
        <Button asChild variant="outline">
          <Link href="/admin/requests">
            مدیریت درخواست‌ها
            <ArrowLeft className="size-4" aria-hidden="true" />
          </Link>
        </Button>
      </header>

      {loading ? (
        <LoadingBlock label="در حال دریافت آمار پلتفرم…" />
      ) : error ? (
        <ErrorBlock message={error} onRetry={reload} />
      ) : (
        <>
          <section aria-label="آمار کلی" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="کل مشتریان" value={stats?.total_customers ?? 0} icon={Users} tone="brand" />
            <StatCard label="کل درخواست‌ها" value={stats?.total_requests ?? 0} icon={ClipboardList} tone="slate" />
            <StatCard
              label="در انتظار بررسی"
              value={stats?.by_status.pending_review ?? 0}
              icon={Clock3}
              tone="amber"
            />
            <StatCard
              label="در حال بررسی"
              value={stats?.by_status.under_review ?? 0}
              icon={Eye}
              tone="sky"
            />
            <StatCard
              label="تأیید شده"
              value={stats?.by_status.approved ?? 0}
              icon={CheckCircle2}
              tone="emerald"
            />
            <StatCard label="کل پروژه‌ها" value={stats?.total_projects ?? 0} icon={FolderKanban} tone="slate" />
            <StatCard label="کل وب‌سایت‌ها" value={stats?.total_stores ?? 0} icon={Globe} tone="rose" />
          </section>

          <div className="grid gap-5 lg:grid-cols-2">
            <section className="overflow-hidden rounded-2xl border border-border bg-card">
              <div className="flex items-center justify-between border-b border-border px-5 py-4">
                <h2 className="text-sm font-semibold text-ink">آخرین مشتریان</h2>
                <Link href="/admin/customers" className="text-xs text-primary hover:underline">
                  همه مشتریان
                </Link>
              </div>
              {data?.data.recent_customers.length ? (
                <ul className="divide-y divide-border">
                  {data.data.recent_customers.map((customer) => (
                    <li key={customer.id}>
                      <Link
                        href={`/admin/customers/${customer.id}`}
                        className="flex items-center justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-muted/40"
                      >
                        <div>
                          <p className="text-sm font-medium text-ink">{customer.full_name}</p>
                          <p className="text-xs text-muted-foreground" dir="ltr">
                            @{customer.username}
                          </p>
                        </div>
                        <div className="text-end">
                          <p className="text-xs text-muted-foreground">
                            {customer.requests_count ?? 0} درخواست
                          </p>
                          <p className="text-[0.7rem] text-muted-foreground">
                            {formatDate(customer.registered_at ?? customer.created_at)}
                          </p>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="px-5 py-10 text-center text-sm text-muted-foreground">
                  هنوز مشتری ثبت‌نام نکرده است.
                </p>
              )}
            </section>

            <section className="overflow-hidden rounded-2xl border border-border bg-card">
              <div className="flex items-center justify-between border-b border-border px-5 py-4">
                <h2 className="text-sm font-semibold text-ink">آخرین درخواست‌ها</h2>
                <Link href="/admin/requests" className="text-xs text-primary hover:underline">
                  همه درخواست‌ها
                </Link>
              </div>
              {data?.data.recent_requests.length ? (
                <ul className="divide-y divide-border">
                  {data.data.recent_requests.map((item) => (
                    <li key={item.id}>
                      <Link
                        href={`/admin/requests/${item.id}`}
                        className="flex items-center justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-muted/40"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-ink">
                            {item.site_title ?? item.business_name ?? item.type_label}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            {item.customer?.full_name} — {item.type_label}
                          </p>
                        </div>
                        <StatusBadge status={item.status} label={item.status_label} />
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="px-5 py-10 text-center text-sm text-muted-foreground">
                  هنوز درخواستی ثبت نشده است.
                </p>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
}
