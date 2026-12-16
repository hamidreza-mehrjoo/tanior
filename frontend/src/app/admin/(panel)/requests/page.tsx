"use client";

import Link from "next/link";
import { useState } from "react";
import { ClipboardList, Search } from "lucide-react";

import { EmptyState } from "@/components/shared/empty-state";
import { ErrorBlock, LoadingBlock } from "@/components/shared/loading-block";
import { Pagination } from "@/components/shared/pagination";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { JalaliDatePicker } from "@/components/ui/jalali-date-picker";
import { NativeSelect } from "@/components/ui/native-select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useApiData, useDebouncedValue } from "@/hooks/use-api-data";
import { formatDate, toPersianDigits } from "@/lib/format";
import { requestTypes, statusOptions } from "@/lib/site";
import type { AdminWebsiteRequest, Paginated } from "@/lib/types";

export default function AdminRequestsPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [type, setType] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebouncedValue(search);

  const query = new URLSearchParams({ page: String(page) });
  if (debouncedSearch.trim()) query.set("search", debouncedSearch.trim());
  if (status) query.set("status", status);
  if (type) query.set("type", type);
  if (dateFrom) query.set("date_from", dateFrom);
  if (dateTo) query.set("date_to", dateTo);

  const { data, loading, error, reload } = useApiData<Paginated<AdminWebsiteRequest>>(
    `/admin/website-requests?${query.toString()}`,
  );

  return (
    <div className="space-y-5">
      <header className="space-y-3">
        <div>
          <h1 className="text-xl font-bold text-ink">همه درخواست‌ها</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {data
              ? `${toPersianDigits(data.meta.total)} درخواست با فیلتر فعلی پیدا شد.`
              : "بررسی، ویرایش، تغییر وضعیت و ثبت یادداشت داخلی برای درخواست‌ها"}
          </p>
        </div>
        <div className="flex flex-col gap-3 lg:flex-row lg:flex-wrap">
          <div className="relative min-w-56 flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="جست‌وجوی عنوان سایت، کسب‌وکار، نشانی یا مشتری"
              className="pr-9"
              aria-label="جست‌وجوی درخواست‌ها"
            />
          </div>
          <div className="w-full lg:w-44">
            <NativeSelect
              value={type}
              onChange={(event) => {
                setType(event.target.value);
                setPage(1);
              }}
              aria-label="فیلتر نوع درخواست"
            >
              <option value="">همه نوع‌ها</option>
              {requestTypes.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </NativeSelect>
          </div>
          <div className="w-full lg:w-44">
            <NativeSelect
              value={status}
              onChange={(event) => {
                setStatus(event.target.value);
                setPage(1);
              }}
              aria-label="فیلتر وضعیت درخواست"
            >
              <option value="">همه وضعیت‌ها</option>
              {statusOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </NativeSelect>
          </div>
          <div className="w-full lg:w-44">
            <JalaliDatePicker
              value={dateFrom}
              onChange={(value) => {
                setDateFrom(value);
                setPage(1);
              }}
              placeholder="از تاریخ ثبت"
            />
          </div>
          <div className="w-full lg:w-44">
            <JalaliDatePicker
              value={dateTo}
              onChange={(value) => {
                setDateTo(value);
                setPage(1);
              }}
              placeholder="تا تاریخ ثبت"
            />
          </div>
        </div>
      </header>

      {loading ? (
        <LoadingBlock label="در حال دریافت درخواست‌ها…" />
      ) : error ? (
        <ErrorBlock message={error} onRetry={reload} />
      ) : !data || data.data.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="درخواستی با این فیلتر پیدا نشد"
          description="عبارت جست‌وجو یا فیلترها را تغییر دهید."
        />
      ) : (
        <>
          <div className="overflow-hidden rounded-2xl border border-border bg-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>موضوع</TableHead>
                  <TableHead>مشتری</TableHead>
                  <TableHead>نوع درخواست</TableHead>
                  <TableHead>تاریخ ثبت</TableHead>
                  <TableHead>وضعیت</TableHead>
                  <TableHead className="text-end">جزئیات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.data.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>
                      <p className="font-medium text-ink">
                        {item.site_title ?? item.business_name ?? item.type_label}
                      </p>
                      <p className="max-w-64 truncate text-xs text-muted-foreground">
                        {item.business_activity ?? item.description ?? "—"}
                      </p>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {item.customer?.full_name ?? "—"}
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
          </div>
          <Pagination meta={data.meta} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
