import type { Metadata } from "next";

import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = {
  title: "ثبت‌نام مشتری",
  description: "حساب مشتری تانیور را بسازید و درخواست ساخت وب‌سایت خود را ثبت کنید.",
  robots: { index: false, follow: false },
};

export default function RegisterPage() {
  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-2xl leading-[1.5] text-ink">ساخت حساب مشتری</h1>
        <p className="text-sm leading-7 text-muted-foreground">
          با تکمیل این فرم حساب شما ساخته می‌شود و می‌توانید درخواست وب‌سایت ثبت کنید.
        </p>
      </header>
      <RegisterForm />
    </div>
  );
}
