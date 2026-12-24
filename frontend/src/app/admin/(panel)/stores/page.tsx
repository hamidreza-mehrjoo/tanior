"use client";

import Link from "next/link";
import { useState } from "react";
import { Globe, Search } from "lucide-react";

import { EmptyState } from "@/components/shared/empty-state";
import { ErrorBlock, LoadingBlock } from "@/components/shared/loading-block";
import { Pagination } from "@/components/shared/pagination";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { storeStatusVariant } from "@/lib/format";
import { storeStatusOptions } from "@/lib/site";
import type { Paginated, Store } from "@/lib/types";

export default function AdminStoresPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebouncedValue(search);

  const query = new URLSearchParams({ page: String(page) });
  if (debouncedSearch.trim()) query.set("search", debouncedSearch.trim());
  if (status) query.set("status", status);

  const { data, loading, error, reload } = useApiData<Paginated<Store>>(
    `/admin/stores?${query.toString()}`,
  );

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-xl font-bold text-ink">وب‌سایت‌ها</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          وب‌سایت‌های واقعی مشتریان. هر مشتری می‌تواند چند وب‌سایت داشته باشد.
        </p>
      </header>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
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
            placeholder="جست‌وجوی نام، نشانه، دامنه یا مشتری"
            className="pr-9"
            aria-label="جست‌وجوی وب‌سایت‌ها"
          />
        </div>
        <div className="w-full sm:w-52">
          <NativeSelect
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(1);
            }}
            aria-label="فیلتر وضعیت وب‌سایت"
          >
            <option value="">همه وضعیت‌ها</option>
            {storeStatusOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </NativeSelect>
        </div>
      </div>

      {loading ? (
        <LoadingBlock label="در حال دریافت وب‌سایت‌ها…" />
      ) : error ? (
        <ErrorBlock message={error} onRetry={reload} />
      ) : !data || data.data.length === 0 ? (
        <EmptyState
          icon={Globe}
          title="وب‌سایتی پیدا نشد"
          description="هنوز وب‌سایتی ثبت نشده است."
        />
      ) : (
        <>
          <div className="overflow-hidden rounded-2xl border border-border bg-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>نام وب‌سایت</TableHead>
                  <TableHead>مشتری</TableHead>
                  <TableHead>دامنه اصلی</TableHead>
                  <TableHead>وضعیت</TableHead>
                  <TableHead className="text-end">جزئیات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.data.map((store) => (
                  <TableRow key={store.id}>
                    <TableCell>
                      <p className="font-medium text-ink">{store.name}</p>
                      <p className="text-xs text-muted-foreground" dir="ltr">
                        {store.slug}
                      </p>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {store.customer?.full_name ?? "—"}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      <span dir="ltr">{store.primary_domain ?? "—"}</span>
                    </TableCell>
                    <TableCell>
                      <Badge variant={storeStatusVariant[store.status]}>{store.status_label}</Badge>
                    </TableCell>
                    <TableCell className="text-end">
                      <Button asChild variant="ghost" size="sm">
                        <Link href={`/admin/stores/${store.id}`}>مدیریت</Link>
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
