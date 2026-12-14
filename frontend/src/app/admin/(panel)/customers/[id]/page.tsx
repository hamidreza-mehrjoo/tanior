"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowRight, Mail, MapPin, Phone, UserRound } from "lucide-react";

import { EmptyState } from "@/components/shared/empty-state";
import { ErrorBlock, LoadingBlock } from "@/components/shared/loading-block";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useApiData } from "@/hooks/use-api-data";
import { formatDate, toPersianDigits } from "@/lib/format";
import type { AdminCustomerDetail } from "@/lib/types";

export default function AdminCustomerDetailPage() {
  const params = useParams<{ id: string }>();
  const { data, loading, error, reload } = useApiData<AdminCustomerDetail>(
    `/admin/customers/${params.id}`,
  );

  const detail = data?.data;

  return (
    <div className="space-y-5">
      <Link
        href="/admin/customers"
        className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-ink"
      >
        <ArrowRight className="size-3.5" aria-hidden="true" />
        بازگشت به مشتریان
      </Link>

      {loading ? (
        <LoadingBlock label="در حال دریافت پروفایل مشتری…" />
      ) : error ? (
        <ErrorBlock message={error} onRetry={reload} />
      ) : detail ? (
        <>
          <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="grid size-12 place-items-center rounded-2xl bg-brand-soft text-primary">
                  <UserRound className="size-6" aria-hidden="true" />
                </span>
                <div>
                  <h1 className="text-xl font-bold text-ink">{detail.customer.full_name}</h1>
                  <p className="mt-0.5 text-sm text-muted-foreground" dir="ltr">
                    @{detail.customer.username}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-secondary px-2.5 py-1.5" dir="ltr">
                  <Phone className="size-3.5" aria-hidden="true" />
                  {detail.customer.mobile}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-secondary px-2.5 py-1.5" dir="ltr">
                  <Mail className="size-3.5" aria-hidden="true" />
                  {detail.customer.email ?? "بدون ایمیل"}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-secondary px-2.5 py-1.5">
                  <MapPin className="size-3.5" aria-hidden="true" />
                  عضویت: {formatDate(detail.customer.registered_at ?? detail.customer.created_at)}
                </span>
              </div>
            </div>

            <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
              {[
                { label: "کل", value: detail.stats.total },
                { label: "در انتظار", value: detail.stats.pending },
                { label: "در بررسی", value: detail.stats.reviewing },
                { label: "پذیرفته", value: detail.stats.accepted },
                { label: "رد شده", value: detail.stats.rejected },
                { label: "در انجام", value: detail.stats.in_progress },
                { label: "تکمیل", value: detail.stats.completed },
              ].map((item) => (
                <div key={item.label} className="rounded-xl border border-border bg-background p-3 text-center">
                  <dt className="text-[0.7rem] text-muted-foreground">{item.label}</dt>
                  <dd className="mt-1 text-lg font-bold text-ink">{toPersianDigits(item.value)}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="overflow-hidden rounded-2xl border border-border bg-card">
            <h2 className="border-b border-border px-5 py-4 text-sm font-semibold text-ink">
              درخواست‌های این مشتری
            </h2>
            {detail.requests.data.length === 0 ? (
              <div className="p-5">
                <EmptyState
                  icon={UserRound}
                  title="این مشتری درخواستی ثبت نکرده است"
                  description="پس از ثبت درخواست، فهرست آن در همین بخش نمایش داده می‌شود."
                />
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>موضوع</TableHead>
                    <TableHead>نوع درخواست</TableHead>
                    <TableHead>تاریخ ثبت</TableHead>
                    <TableHead>وضعیت</TableHead>
                    <TableHead className="text-end">جزئیات</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {detail.requests.data.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium text-ink">
                        {item.business_name ?? item.type_label}
                      </TableCell>
                      <TableCell className="text-muted-foreground">{item.type_label}</TableCell>
                      <TableCell className="text-muted-foreground">{formatDate(item.submitted_at)}</TableCell>
                      <TableCell>
                        <StatusBadge status={item.status} label={item.status_label} />
                      </TableCell>
                      <TableCell className="text-end">
                        <Button asChild variant="ghost" size="sm">
                          <Link href={`/admin/requests/${item.id}`}>بررسی</Link>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </section>
        </>
      ) : null}
    </div>
  );
}
