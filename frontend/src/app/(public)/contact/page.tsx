import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Clock, Mail, MapPin, Phone } from "lucide-react";

import { Reveal } from "@/components/site/reveal";
import { Button } from "@/components/ui/button";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "تماس با ما",
  description:
    "برای مشاوره، پشتیبانی یا ثبت درخواست وب‌سایت با تیم تانیور تماس بگیرید.",
};

const channels = [
  {
    icon: Phone,
    title: "تلفن",
    value: site.contact.phone,
    href: `tel:${site.contact.phoneHref}`,
    description: "در ساعات کاری پاسخگو هستیم.",
    ltr: true,
  },
  {
    icon: Mail,
    title: "ایمیل",
    value: site.contact.email,
    href: `mailto:${site.contact.email}`,
    description: "معمولاً در کمتر از یک روز کاری پاسخ می‌دهیم.",
    ltr: true,
  },
  {
    icon: MapPin,
    title: "آدرس دفتر",
    value: site.contact.address,
    description: "بازدید حضوری با هماهنگی قبلی انجام می‌شود.",
  },
  {
    icon: Clock,
    title: "ساعات پاسخ‌گویی",
    value: site.contact.hours,
    description: "پشتیبانی اضطراری سرویس‌ها خارج از این ساعت هم فعال است.",
  },
];

export default function ContactPage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-border bg-ink py-20 text-white">
        <div className="absolute inset-0 bg-grid opacity-[0.15]" aria-hidden="true" />
        <div className="container-page relative max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs text-white/75">
            تماس با تانیور
          </span>
          <h1 className="mt-5 text-3xl leading-[1.4] font-bold sm:text-4xl sm:leading-[1.35]">
            سؤال، ایده یا درخواستی دارید؟ صحبت کنیم
          </h1>
          <p className="mt-5 max-w-2xl text-sm leading-8 text-white/65">
            اگر می‌خواهید وب‌سایت بسازید، سریع‌ترین راه ثبت درخواست در پنل مشتری است. برای
            مشاوره، پشتیبانی یا همکاری از راه‌های زیر با ما در تماس باشید.
          </p>
        </div>
      </section>

      <section className="container-page grid gap-8 py-20 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="grid gap-4 sm:grid-cols-2">
          {channels.map((channel, index) => (
            <Reveal
              key={channel.title}
              delay={index * 60}
              className="rounded-2xl border border-border bg-card p-6"
            >
              <span className="grid size-10 place-items-center rounded-xl bg-brand-soft text-primary">
                <channel.icon className="size-5" aria-hidden="true" />
              </span>
              <p className="mt-4 text-xs text-muted-foreground">{channel.title}</p>
              {channel.href ? (
                <a
                  href={channel.href}
                  dir={channel.ltr ? "ltr" : undefined}
                  className="mt-1 block text-sm font-semibold text-ink hover:text-primary"
                >
                  {channel.value}
                </a>
              ) : (
                <p className="mt-1 text-sm leading-7 font-semibold text-ink">{channel.value}</p>
              )}
              <p className="mt-2 text-xs leading-6 text-muted-foreground">
                {channel.description}
              </p>
            </Reveal>
          ))}
        </div>

        <Reveal
          delay={120}
          className="relative overflow-hidden rounded-3xl bg-gradient-to-tr from-[#1b2a6b] via-[#2f5bff] to-[#0f8f83] p-8 text-white"
        >
          <div className="absolute inset-0 bg-dots opacity-25" aria-hidden="true" />
          <div className="relative space-y-4">
            <h2 className="text-xl leading-[1.6] font-bold">درخواست وب‌سایت ثبت کنید</h2>
            <p className="text-sm leading-8 text-white/80">
              وقتی درخواست را در پلتفرم ثبت می‌کنید، جزئیات کسب‌وکار و نیاز شما در سامانه تانیور
              بایگانی می‌شود. کارشناسان درخواست شما را بررسی می‌کنند و وضعیت آن را از پنل مشتری
              می‌بینید.
            </p>
            <ul className="space-y-2 text-sm text-white/80">
              <li>• ثبت درخواست و بررسی اولیه رایگان</li>
              <li>• پیگیری وضعیت به‌صورت آنلاین</li>
              <li>• بدون نیاز به دانش فنی</li>
            </ul>
            <div className="flex flex-col gap-3 pt-3 sm:flex-row">
              <Button asChild variant="light">
                <Link href="/register">
                  ساخت حساب مشتری
                  <ArrowLeft className="size-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild variant="outlineLight">
                <Link href="/login">ورود مشتریان</Link>
              </Button>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
