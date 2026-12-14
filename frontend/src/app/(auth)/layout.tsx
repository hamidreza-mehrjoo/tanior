import Link from "next/link";
import { ArrowRight, CheckCircle2, Sparkles } from "lucide-react";

import { Logo } from "@/components/brand/logo";

const benefits = [
  "درخواست وب‌سایت را در چند دقیقه ثبت کنید.",
  "وضعیت درخواست را همیشه در پنل ببینید.",
  "همه درخواست‌های خود را در یک‌جا مدیریت کنید.",
];

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1fr_1.05fr]">
      <aside className="relative hidden overflow-hidden bg-ink p-10 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute inset-0 bg-grid opacity-[0.16]" aria-hidden="true" />
        <div
          className="absolute -bottom-24 -left-16 size-80 rounded-full bg-[#2f5bff]/30 blur-[110px]"
          aria-hidden="true"
        />
        <div className="relative">
          <Logo variant="light" />
        </div>

        <div className="relative space-y-6">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-white/75">
            <Sparkles className="size-3.5 text-aqua" aria-hidden="true" />
            پلتفرم وب‌سایت کسب‌وکارها
          </span>
          <h2 className="max-w-sm text-2xl leading-[1.55] font-bold">
            ساخت وب‌سایت، بدون ابهام و بدون پیگیری تلفنی
          </h2>
          <ul className="space-y-3 text-sm text-white/65">
            {benefits.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-aqua" aria-hidden="true" />
                <span className="leading-7">{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <Link
          href="/"
          className="relative inline-flex items-center gap-2 text-xs text-white/55 transition-colors hover:text-white"
        >
          <ArrowRight className="size-3.5" aria-hidden="true" />
          بازگشت به وب‌سایت تانیور
        </Link>
      </aside>

      <main id="main" className="flex items-center justify-center bg-background px-5 py-10 sm:px-10">
        <div className="w-full max-w-lg">
          <div className="mb-8 flex items-center justify-between lg:hidden">
            <Logo />
            <Link href="/" className="text-xs text-muted-foreground hover:text-ink">
              صفحه اصلی
            </Link>
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}
