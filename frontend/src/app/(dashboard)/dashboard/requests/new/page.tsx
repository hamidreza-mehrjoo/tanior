import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { RequestForm } from "@/components/dashboard/request-form";

export default function NewRequestPage() {
  return (
    <div className="space-y-5">
      <header className="space-y-2">
        <Link
          href="/dashboard/requests"
          className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-ink"
        >
          <ArrowRight className="size-3.5" aria-hidden="true" />
          بازگشت به درخواست‌ها
        </Link>
        <h1 className="text-xl font-bold text-ink">ثبت درخواست جدید</h1>
        <p className="text-sm text-muted-foreground">
          نوع درخواست را انتخاب کنید: طراحی وب‌سایت، تغییرات در سایت، تغییر رمز یا نام کاربری و
          درخواست کلی.
        </p>
      </header>
      <RequestForm />
    </div>
  );
}
