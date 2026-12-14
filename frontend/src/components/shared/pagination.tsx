"use client";

import { ChevronRight, ChevronLeft } from "lucide-react";

import { Button } from "@/components/ui/button";
import { toPersianDigits } from "@/lib/format";
import type { PaginationMeta } from "@/lib/types";

export function Pagination({
  meta,
  onPageChange,
}: {
  meta: PaginationMeta;
  onPageChange: (page: number) => void;
}) {
  if (!meta || meta.last_page <= 1) {
    return (
      <p className="text-xs text-muted-foreground">
        مجموع {toPersianDigits(meta?.total ?? 0)} مورد
      </p>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-xs text-muted-foreground">
        صفحه {toPersianDigits(meta.current_page)} از {toPersianDigits(meta.last_page)} — مجموع{" "}
        {toPersianDigits(meta.total)} مورد
      </p>
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(meta.current_page - 1)}
          disabled={meta.current_page <= 1}
        >
          <ChevronRight className="size-4" aria-hidden="true" />
          قبلی
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(meta.current_page + 1)}
          disabled={meta.current_page >= meta.last_page}
        >
          بعدی
          <ChevronLeft className="size-4" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}
