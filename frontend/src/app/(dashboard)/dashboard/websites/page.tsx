"use client";

import { useState } from "react";
import Link from "next/link";
import { ExternalLink, Globe } from "lucide-react";

import { EmptyState } from "@/components/shared/empty-state";
import { ErrorBlock, LoadingBlock } from "@/components/shared/loading-block";
import { Pagination } from "@/components/shared/pagination";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useApiData } from "@/hooks/use-api-data";
import { storeStatusVariant } from "@/lib/format";
import type { Paginated, Store } from "@/lib/types";

export default function CustomerWebsitesPage() {
  const [page, setPage] = useState(1);
  const { data, loading, error, reload } = useApiData<Paginated<Store>>(
    `/stores?page=${page}`,
  );
  const stores = data?.data ?? [];

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-xl font-bold text-ink">وب‌سایت‌های من</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          وب‌سایت‌هایی که تانیور برای شما ساخته و تحویل داده است.
        </p>
      </header>

      {loading ? (
        <LoadingBlock label="در حال دریافت وب‌سایت‌ها…" />
      ) : error ? (
        <ErrorBlock message={error} onRetry={reload} />
      ) : stores.length === 0 ? (
        <EmptyState
          icon={Globe}
          title="هنوز وب‌سایتی ندارید"
          description="بعد از تکمیل درخواست، وب‌سایت شما در این بخش نمایش داده می‌شود."
        />
      ) : (
        <>
          <div className="overflow-hidden rounded-2xl border border-border bg-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>نام وب‌سایت</TableHead>
                  <TableHead>نشانی (slug)</TableHead>
                  <TableHead>دامنه</TableHead>
                  <TableHead>وضعیت</TableHead>
                  <TableHead>سایت</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {stores.map((store) => (
                  <TableRow key={store.id}>
                    <TableCell className="font-medium text-ink">{store.name}</TableCell>
                    <TableCell className="text-muted-foreground">
                      <span dir="ltr">{store.slug}</span>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      <span dir="ltr">{store.primary_domain ?? "—"}</span>
                    </TableCell>
                    <TableCell>
                      <Badge variant={storeStatusVariant[store.status]}>{store.status_label}</Badge>
                    </TableCell>
                    <TableCell>
                      <Link
                        href={`/site/${store.slug}`}
                        target="_blank"
                        className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                      >
                        مشاهده سایت
                        <ExternalLink className="size-3.5" aria-hidden="true" />
                      </Link>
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
