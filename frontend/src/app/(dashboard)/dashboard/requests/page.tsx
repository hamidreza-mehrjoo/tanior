"use client";

import Link from "next/link";
import { useState } from "react";
import { FileText, PlusCircle } from "lucide-react";

import { EmptyState } from "@/components/shared/empty-state";
import { ErrorBlock, LoadingBlock } from "@/components/shared/loading-block";
import { Pagination } from "@/components/shared/pagination";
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
import { formatDate } from "@/lib/format";
import type { Paginated, WebsiteRequest } from "@/lib/types";

export default function RequestsPage() {
  const [page, setPage] = useState(1);
  const { data, loading, error, reload } = useApiData<Paginated<WebsiteRequest>>(
    `/website-requests?page=${page}`,
  );

  const requests = data?.data ?? [];

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-ink">درخواست‌های من</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            همه درخواست‌های شما و وضعیت فعلی هر کدام.
          </p>
        </div>
        <Button asChild>
          <Link href="/dashboard/requests/new">
            <PlusCircle className="size-4" aria-hidden="true" />
            درخواست جدید
          </Link>
        </Button>
      </header>

      {loading ? (
        <LoadingBlock label="در حال دریافت درخواست‌ها…" />
      ) : error ? (
        <ErrorBlock message={error} onRetry={reload} />
      ) : requests.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="هنوز درخواستی ثبت نکرده‌اید"
          description="وقتی درخواستی ثبت کنید، نوع درخواست و وضعیت پیشرفت آن اینجا نمایش داده می‌شود."
          action={
            <Button asChild>
              <Link href="/dashboard/requests/new">ثبت اولین درخواست</Link>
            </Button>
          }
        />
      ) : (
        <>
          <div className="overflow-hidden rounded-2xl border border-border bg-card">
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
                {requests.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium text-ink">
                      {item.site_title ?? item.business_name ?? item.type_label}
                    </TableCell>
                    <TableCell className="text-muted-foreground">{item.type_label}</TableCell>
                    <TableCell className="text-muted-foreground">{formatDate(item.submitted_at)}</TableCell>
                    <TableCell>
                      <StatusBadge status={item.status} label={item.status_label} />
                    </TableCell>
                    <TableCell className="text-end">
                      <Button asChild variant="ghost" size="sm">
                        <Link href={`/dashboard/requests/${item.id}`}>مشاهده</Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          {data ? <Pagination meta={data.meta} onPageChange={setPage} /> : null}
        </>
      )}
    </div>
  );
}
