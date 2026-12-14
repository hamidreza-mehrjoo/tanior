import { Badge } from "@/components/ui/badge";
import { statusVariant } from "@/lib/format";
import type { RequestStatus } from "@/lib/types";

export function StatusBadge({ status, label }: { status: RequestStatus; label?: string }) {
  const fallback: Record<RequestStatus, string> = {
    pending: "در انتظار بررسی",
    reviewing: "در حال بررسی",
    accepted: "پذیرفته شده",
    rejected: "رد شده",
    in_progress: "در حال انجام",
    completed: "تکمیل شده",
  };

  return <Badge variant={statusVariant[status]}>{label ?? fallback[status]}</Badge>;
}
