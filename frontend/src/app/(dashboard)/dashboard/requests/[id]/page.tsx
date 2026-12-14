"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowRight, Building2, CalendarDays, CircleAlert, FileText } from "lucide-react";

import { ErrorBlock, LoadingBlock } from "@/components/shared/loading-block";
import { StatusBadge } from "@/components/shared/status-badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useApiData } from "@/hooks/use-api-data";
import { formatDate, formatDateTime } from "@/lib/format";
import type { WebsiteRequest } from "@/lib/types";
import { cn } from "@/lib/utils";

const designFlow = [
  { key: "pending", label: "ثبت و در انتظار بررسی" },
  { key: "reviewing", label: "بررسی کارشناسان" },
  { key: "accepted", label: "پذیرش درخواست" },
  { key: "in_progress", label: "طراحی و توسعه" },
  { key: "completed", label: "تحویل و تکمیل" },
] as const;

const generalFlow = [
  { key: "pending", label: "ثبت و در انتظار بررسی" },
  { key: "reviewing", label: "بررسی کارشناسان" },
  { key: "accepted", label: "پذیرش درخواست" },
  { key: "in_progress", label: "در حال انجام" },
  { key: "completed", label: "تکمیل درخواست" },
] as const;

export default function RequestDetailPage() {
  const params = useParams<{ id: string }>();
  const { data, loading, error, reload } = useApiData<{ data: WebsiteRequest }>(
    `/website-requests/${params.id}`,
  );

  const request = data?.data;
  const flow = request?.type === "website_design" ? designFlow : generalFlow;
  const rejected = request?.status === "rejected";
  const currentIndex = request
    ? flow.findIndex((item) => item.key === request.status)
    : -1;

  return (
    <div className="space-y-5">
      <header className="space-y-2">
        <Link
          href="/dashboard/requests"
          className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-ink"
        >
          <ArrowRight className="size-3.5" aria-hidden="true" />
          بازگشت به درخواست‌ها
        </Link>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-xl font-bold text-ink">جزئیات درخواست</h1>
          {request ? <StatusBadge status={request.status} label={request.status_label} /> : null}
        </div>
      </header>

      {loading ? (
        <LoadingBlock label="در حال دریافت درخواست…" />
      ) : error ? (
        <ErrorBlock message={error} onRetry={reload} />
      ) : request ? (
        <>
          {rejected ? (
            <Alert variant="destructive">
              <CircleAlert aria-hidden="true" />
              <AlertTitle>این درخواست رد شده است</AlertTitle>
              <AlertDescription>
                برای اطلاعات بیشتر با تیم تانیور تماس بگیرید یا درخواست جدیدی ثبت کنید.
              </AlertDescription>
            </Alert>
          ) : null}

          <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
            <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
              <h2 className="text-sm font-semibold text-ink">اطلاعات درخواست</h2>
              <dl className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <dt className="text-xs text-muted-foreground">نوع درخواست</dt>
                  <dd className="mt-1 flex items-center gap-1.5 text-sm font-medium text-ink">
                    <FileText className="size-4 text-primary" aria-hidden="true" />
                    {request.type_label}
                  </dd>
                </div>
                {request.business_name ? (
                  <div>
                    <dt className="text-xs text-muted-foreground">نام کسب‌وکار</dt>
                    <dd className="mt-1 flex items-center gap-1.5 text-sm font-medium text-ink">
                      <Building2 className="size-4 text-primary" aria-hidden="true" />
                      {request.business_name}
                    </dd>
                  </div>
                ) : null}
                {request.business_activity ? (
                  <div>
                    <dt className="text-xs text-muted-foreground">زمینه فعالیت</dt>
                    <dd className="mt-1 text-sm font-medium text-ink">
                      {request.business_activity}
                    </dd>
                  </div>
                ) : null}
                {request.website_type_label ? (
                  <div>
                    <dt className="text-xs text-muted-foreground">نوع وب‌سایت</dt>
                    <dd className="mt-1 text-sm font-medium text-ink">
                      {request.website_type_label}
                    </dd>
                  </div>
                ) : null}
                <div>
                  <dt className="text-xs text-muted-foreground">تاریخ ثبت</dt>
                  <dd className="mt-1 flex items-center gap-1.5 text-sm font-medium text-ink">
                    <CalendarDays className="size-4 text-primary" aria-hidden="true" />
                    {formatDate(request.submitted_at)}
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-xs text-muted-foreground">آخرین به‌روزرسانی وضعیت</dt>
                  <dd className="mt-1 text-sm text-ink">{formatDateTime(request.updated_at)}</dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-xs text-muted-foreground">توضیحات شما</dt>
                  <dd className="mt-1 text-sm leading-7 text-ink">
                    {request.description ?? "توضیحی ثبت نشده است."}
                  </dd>
                </div>
              </dl>
            </section>

            <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-ink">
                <FileText className="size-4 text-primary" aria-hidden="true" />
                روند پیشرفت
              </h2>
              <ol className="mt-5 space-y-4">
                {flow.map((step, index) => {
                  const done = !rejected && currentIndex >= index;
                  const active = !rejected && currentIndex === index;
                  return (
                    <li key={step.key} className="flex items-start gap-3">
                      <span
                        className={cn(
                          "mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border text-[0.65rem] font-bold",
                          done
                            ? "border-transparent bg-primary text-primary-foreground"
                            : "border-border bg-muted text-muted-foreground",
                        )}
                        aria-hidden="true"
                      >
                        {index + 1}
                      </span>
                      <div>
                        <p
                          className={cn(
                            "text-sm",
                            active ? "font-semibold text-ink" : done ? "text-ink" : "text-muted-foreground",
                          )}
                        >
                          {step.label}
                        </p>
                        {active ? (
                          <p className="mt-0.5 text-xs text-primary">مرحله فعلی درخواست</p>
                        ) : null}
                      </div>
                    </li>
                  );
                })}
              </ol>
              <p className="mt-5 rounded-xl bg-muted px-3 py-2.5 text-xs leading-6 text-muted-foreground">
                در صورت تغییر وضعیت، آخرین حالت در همین صفحه نمایش داده می‌شود. یادداشت‌های
                داخلی تانیور برای مشتری نمایش داده نمی‌شود.
              </p>
            </section>
          </div>
        </>
      ) : null}
    </div>
  );
}
