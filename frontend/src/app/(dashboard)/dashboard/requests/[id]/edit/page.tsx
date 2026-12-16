"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowRight, FileText } from "lucide-react";

import { RequestForm } from "@/components/dashboard/request-form";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorBlock, LoadingBlock } from "@/components/shared/loading-block";
import { Button } from "@/components/ui/button";
import { useApiData } from "@/hooks/use-api-data";
import type { WebsiteRequest } from "@/lib/types";

export default function EditRequestPage() {
  const params = useParams<{ id: string }>();
  const { data, loading, error, reload } = useApiData<{ data: WebsiteRequest }>(
    `/website-requests/${params.id}`,
  );

  const request = data?.data;

  return (
    <div className="space-y-5">
      <header className="space-y-2">
        <Link
          href={`/dashboard/requests/${params.id}`}
          className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-ink"
        >
          <ArrowRight className="size-3.5" aria-hidden="true" />
          بازگشت به جزئیات درخواست
        </Link>
        <div>
          <h1 className="text-xl font-bold text-ink">ویرایش درخواست</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            اطلاعات درخواست را تا زمانی که وضعیت آن قابل ویرایش است تغییر دهید.
          </p>
        </div>
      </header>

      {loading ? (
        <LoadingBlock label="در حال دریافت درخواست…" />
      ) : error ? (
        <ErrorBlock message={error} onRetry={reload} />
      ) : request ? (
        request.can_edit ? (
          <RequestForm request={request} />
        ) : (
          <EmptyState
            icon={FileText}
            title="این درخواست قابل ویرایش نیست"
            description="وضعیت فعلی درخواست اجازه ویرایش نمی‌دهد."
            action={
              <Button asChild variant="outline">
                <Link href={`/dashboard/requests/${params.id}`}>مشاهده درخواست</Link>
              </Button>
            }
          />
        )
      ) : null}
    </div>
  );
}
