import Link from "next/link";
import { ArrowRight, Globe } from "lucide-react";

import { Alert, AlertDescription } from "@/components/ui/alert";

export default async function CustomerCreateWebsitePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <div className="space-y-5">
      <Link
        href={`/dashboard/requests/${id}`}
        className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-ink"
      >
        <ArrowRight className="size-3.5" aria-hidden="true" />
        بازگشت به درخواست
      </Link>

      <header>
        <h1 className="flex items-center gap-2 text-xl font-bold text-ink">
          <Globe className="size-5 text-primary" aria-hidden="true" />
          ساخت وب‌سایت
        </h1>
      </header>

      <Alert>
        <AlertDescription>
          ساخت وب‌سایت توسط تیم تانیور انجام می‌شود. پس از آماده شدن سایت، آن را در بخش
          «وب‌سایت‌های من» مشاهده می‌کنید.
        </AlertDescription>
      </Alert>
    </div>
  );
}
