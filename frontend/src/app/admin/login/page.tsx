import type { Metadata } from "next";
import { Suspense } from "react";

import { AdminLoginForm } from "@/components/auth/admin-login-form";
import { Logo } from "@/components/brand/logo";
import { LoadingBlock } from "@/components/shared/loading-block";

export const metadata: Metadata = {
  title: "ورود مدیران",
  robots: { index: false, follow: false },
};

export default function AdminLoginPage() {
  return (
    <div className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-ink px-5 py-12">
      <div className="absolute inset-0 bg-grid opacity-[0.14]" aria-hidden="true" />
      <div
        className="absolute -top-32 left-1/2 size-96 -translate-x-1/2 rounded-full bg-[#2f5bff]/25 blur-[120px]"
        aria-hidden="true"
      />

      <div className="relative w-full max-w-md">
        <div className="mb-8 flex flex-col items-center gap-3 text-center">
          <Logo variant="light" />
          <div>
            <h1 className="text-xl font-bold text-white">پنل مدیریت تانیور</h1>
            <p className="mt-1 text-sm text-white/55">
              با حساب مدیر وارد شوید تا مشتریان و درخواست‌ها را مدیریت کنید.
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur">
          <Suspense fallback={<LoadingBlock label="آماده‌سازی فرم ورود…" />}>
            <AdminLoginForm />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
