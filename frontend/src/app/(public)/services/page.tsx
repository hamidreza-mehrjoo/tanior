import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Building2, CheckCircle2, LifeBuoy, Palette, Search, Server, ShoppingBag } from "lucide-react";

import { Reveal } from "@/components/site/reveal";
import { SectionHeading } from "@/components/site/section-heading";
import { Button } from "@/components/ui/button";
import { services, steps, websiteTypes } from "@/lib/site";

export const metadata: Metadata = {
  title: "خدمات",
  description:
    "طراحی وب‌سایت اختصاصی، فروشگاه اینترنتی، سئو، میزبانی و پشتیبانی؛ خدمات کامل تانیور برای کسب‌وکار شما.",
};

const details = [
  {
    icon: Palette,
    title: "طراحی وب‌سایت اختصاصی",
    description:
      "طراحی رابط کاربری بر اساس هویت برند شما؛ از صفحات معرفی تا فرم‌های دریافت درخواست.",
    points: [
      "طراحی واکنش‌گرا برای موبایل، تبلت و دسکتاپ",
      "تایپوگرافی و چیدمان راست‌به‌چپ",
      "سرعت بارگذاری و دسترس‌پذیری مناسب",
    ],
  },
  {
    icon: ShoppingBag,
    title: "فروشگاه اینترنتی",
    description:
      "زیرساخت فروش آنلاین با مدیریت محصول، سفارش، تخفیف و اتصال به درگاه پرداخت.",
    points: [
      "مدیریت محصولات، دسته‌بندی و موجودی",
      "سبد خرید و فرآیند پرداخت ساده",
      "گزارش فروش و سفارش‌های جدید",
    ],
  },
  {
    icon: Building2,
    title: "وب‌سایت شرکتی و خدماتی",
    description:
      "ساختار منظم برای معرفی شرکت، خدمات، نمونه‌کارها و دریافت درخواست مشتری.",
    points: [
      "صفحات درباره ما، خدمات و نمونه‌کار",
      "فرم درخواست مشاوره",
      "اتصال به شبکه‌های اجتماعی",
    ],
  },
  {
    icon: Search,
    title: "سئو و بهینه‌سازی",
    description:
      "بهبود ساختار فنی و محتوا تا صفحات شما شانس بیشتری برای دیده شدن در گوگل داشته باشند.",
    points: [
      "ساختار URL و داده‌های ساختاریافته",
      "بهینه‌سازی سرعت و تصاویر",
      "بازبینی محتوای صفحات کلیدی",
    ],
  },
  {
    icon: LifeBuoy,
    title: "پشتیبانی و نگهداری",
    description:
      "نگهداری دوره‌ای وب‌سایت تا همیشه به‌روز، امن و در دسترس باقی بماند.",
    points: [
      "به‌روزرسانی امنیتی",
      "پشتیبان‌گیری منظم",
      "رفع اشکال و تغییرات جزئی",
    ],
  },
  {
    icon: Server,
    title: "میزبانی و زیرساخت",
    description:
      "تأمین دامنه، گواهی SSL و سرور مناسب با نیاز وب‌سایت شما.",
    points: [
      "ثبت و مدیریت دامنه",
      "گواهی امنیتی SSL",
      "پایش دسترس‌پذیری سرویس",
    ],
  },
];

export default function ServicesPage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-border bg-ink py-20 text-white">
        <div className="absolute inset-0 bg-grid opacity-[0.15]" aria-hidden="true" />
        <div className="container-page relative max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs text-white/75">
            خدمات تانیور
          </span>
          <h1 className="mt-5 text-3xl leading-[1.4] font-bold sm:text-4xl sm:leading-[1.35]">
            هر چیزی که برای حضور حرفه‌ای در وب لازم دارید
          </h1>
          <p className="mt-5 max-w-2xl text-sm leading-8 text-white/65">
            تانیور یک سرویس کامل است: طراحی، توسعه، سئوی فنی و پشتیبانی. شما فقط کسب‌وکار خود
            را معرفی می‌کنید؛ انتخاب فناوری و اجرا کار ما است.
          </p>
        </div>
      </section>

      <section className="container-page py-20">
        <div className="grid gap-5 lg:grid-cols-2">
          {details.map((detail, index) => (
            <Reveal
              key={detail.title}
              delay={index * 60}
              className="rounded-2xl border border-border bg-card p-6"
            >
              <div className="flex items-center gap-3">
                <span className="grid size-11 place-items-center rounded-xl bg-gradient-to-br from-[#eef2ff] to-[#e8fbf8] text-primary">
                  <detail.icon className="size-5" aria-hidden="true" />
                </span>
                <h2 className="text-base font-semibold text-ink">{detail.title}</h2>
              </div>
              <p className="mt-4 text-sm leading-7 text-muted-foreground">{detail.description}</p>
              <ul className="mt-4 space-y-2">
                {detail.points.map((point) => (
                  <li key={point} className="flex items-start gap-2 text-xs leading-6 text-muted-foreground">
                    <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-emerald-500" aria-hidden="true" />
                    {point}
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="border-y border-border bg-white/60 py-20">
        <div className="container-page">
          <SectionHeading
            eyebrow="انواع وب‌سایت"
            title="برای کدام نوع وب‌سایت درخواست ثبت کنم؟"
            description="در فرم درخواست، یکی از این گزینه‌ها را انتخاب می‌کنید. اگر مطمئن نیستید، گزینه «سایر» را انتخاب کنید."
          />
          <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {websiteTypes.map((type, index) => (
              <Reveal
                key={type.value}
                delay={index * 50}
                className="rounded-xl border border-border bg-card p-5"
              >
                <h3 className="text-sm font-semibold text-ink">{type.label}</h3>
                <p className="mt-1.5 text-xs leading-6 text-muted-foreground">
                  {type.description}
                </p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-20">
        <SectionHeading eyebrow="فرآیند کار" title="از درخواست تا تحویل، در چهار مرحله" />
        <ol className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => (
            <Reveal as="li" key={step.title} delay={index * 70} className="rounded-2xl border border-border bg-card p-5">
              <span className="grid size-8 place-items-center rounded-full bg-brand-soft text-xs font-bold text-primary">
                {index + 1}
              </span>
              <h3 className="mt-3 text-sm font-semibold text-ink">{step.title}</h3>
              <p className="mt-2 text-xs leading-6 text-muted-foreground">{step.description}</p>
            </Reveal>
          ))}
        </ol>
        <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
          <Button asChild size="lg">
            <Link href="/register">
              ثبت درخواست وب‌سایت
              <ArrowLeft className="size-4" aria-hidden="true" />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/portfolio">دیدن نمونه‌کارها</Link>
          </Button>
        </div>
      </section>
    </>
  );
}
