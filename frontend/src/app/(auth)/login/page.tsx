import type { Metadata } from "next";
import { Suspense } from "react";

import { LoginForm } from "@/components/auth/login-form";
import { LoadingBlock } from "@/components/shared/loading-block";

export const metadata: Metadata = {
  title: "ورود مشتریان",
  description: "به پنل مشتریان تانیور وارد شوید و وضعیت درخواست‌های خود را ببینید.",
  robots: { index: false, follow: false },
};

export default function LoginPage() {
  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-2xl leading-[1.5] text-ink">ورود به پنل مشتری</h1>
        <p className="text-sm leading-7 text-muted-foreground">
          با نام کاربری و گذرواژه‌ای که در ثبت‌نام انتخاب کردید وارد شوید.
        </p>
      </header>
      <Suspense fallback={<LoadingBlock label="آماده‌سازی فرم ورود…" />}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
