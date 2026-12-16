import { Badge } from "@/components/ui/badge";
import { statusVariant } from "@/lib/format";
import type { RequestStatus } from "@/lib/types";

export function StatusBadge({ status, label }: { status: RequestStatus; label?: string }) {
  const fallback: Record<RequestStatus, string> = {
    pending_review: "در انتظار بررسی",
    under_review: "در حال بررسی",
    reviewed: "بررسی شده",
    approved: "تأیید شده",
    rejected: "رد شده",
    cancelled: "لغو شده",
  };

  return <Badge variant={statusVariant[status]}>{label ?? fallback[status]}</Badge>;
}
