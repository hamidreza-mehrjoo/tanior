"use client";

import Link from "next/link";
import { useState } from "react";
import { Search, Users } from "lucide-react";

import { EmptyState } from "@/components/shared/empty-state";
import { ErrorBlock, LoadingBlock } from "@/components/shared/loading-block";
import { Pagination } from "@/components/shared/pagination";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import type { Customer, Paginated } from "@/lib/types";

export default function AdminCustomersPage() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebouncedValue(search);

  const query = new URLSearchParams({ page: String(page) });
  if (debouncedSearch.trim()) query.set("search", debouncedSearch.trim());

  const { data, loading, error, reload } = useApiData<Paginated<Customer>>(
    `/admin/customers?${query.toString()}`,
  );

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-ink">مشتریان</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {data ? `${toPersianDigits(data.meta.total)} مشتری ثبت‌نام کرده است.` : "فهرست مشتریان پلتفرم"}
          </p>
        </div>
        <div className="relative w-full sm:w-72">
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
            placeholder="جست‌وجوی نام، نام کاربری یا موبایل"
            className="pr-9"
            aria-label="جست‌وجوی مشتریان"
          />
        </div>
      </header>

      {loading ? (
        <LoadingBlock label="در حال دریافت مشتریان…" />
      ) : error ? (
        <ErrorBlock message={error} onRetry={reload} />
      ) : !data || data.data.length === 0 ? (
        <EmptyState
          icon={Users}
          title="مشتری‌ای پیدا نشد"
          description="با تغییر عبارت جست‌وجو دوباره تلاش کنید."
        />
      ) : (
        <>
          <div className="overflow-hidden rounded-2xl border border-border bg-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>نام</TableHead>
                  <TableHead>نام کاربری</TableHead>
                  <TableHead>موبایل</TableHead>
                  <TableHead>درخواست‌ها</TableHead>
                  <TableHead>تاریخ ثبت‌نام</TableHead>
                  <TableHead className="text-end">جزئیات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.data.map((customer) => (
                  <TableRow key={customer.id}>
                    <TableCell>
                      <p className="font-medium text-ink">{customer.full_name}</p>
                      <p className="text-xs text-muted-foreground">
                        <span dir="ltr">{customer.email ?? "—"}</span>
                      </p>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      <span dir="ltr">@{customer.username}</span>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      <span dir="ltr">{customer.mobile}</span>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {toPersianDigits(customer.requests_count ?? 0)}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatDate(customer.registered_at ?? customer.created_at)}
                    </TableCell>
                    <TableCell className="text-end">
                      <Button asChild variant="ghost" size="sm">
                        <Link href={`/admin/customers/${customer.id}`}>مشاهده</Link>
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
