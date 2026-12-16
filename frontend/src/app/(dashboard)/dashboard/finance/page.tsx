"use client";

import { InvoicePanel } from "@/components/invoices/invoice-panel";
import { ErrorBlock, LoadingBlock } from "@/components/shared/loading-block";
import { useApiData } from "@/hooks/use-api-data";
import type { Invoice } from "@/lib/types";

export default function FinancePage() {
  const { data, loading, error, reload } = useApiData<{ data: Invoice[] }>("/invoices");

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-xl font-bold text-ink">مالی</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          فاکتورها و صورتحساب‌های شما در یک نگاه.
        </p>
      </header>

      {loading ? (
        <LoadingBlock label="در حال دریافت صورتحساب‌ها…" />
      ) : error ? (
        <ErrorBlock message={error} onRetry={reload} />
      ) : data ? (
        <InvoicePanel invoices={data.data} />
      ) : null}
    </div>
  );
}
