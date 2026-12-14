import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Compass, HeartHandshake, Layers, ShieldCheck } from "lucide-react";

import { Reveal } from "@/components/site/reveal";
import { SectionHeading } from "@/components/site/section-heading";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "درباره ما",
  description:
    "تانیور پلتفرم ساخت و مدیریت وب‌سایت کسب‌وکارهاست؛ با فرآیندی شفاف، تیم متخصص و پشتیبانی مستمر.",
};

const values = [
  {
    icon: Compass,
    title: "شفافیت",
    text: "وضعیت هر درخواست، مرحله بعدی و کارهای انجام‌شده روشن است. مشتری منتظر خبر نمی‌ماند.",
  },
  {
    icon: Layers,
    title: "نظم و یکپارچگی",
    text: "طراحی، توسعه، محتوا و پشتیبانی در یک فرآیند منظم و در یک سامانه انجام می‌شود.",
  },
  {
    icon: ShieldCheck,
    title: "امنیت و مسئولیت",
    text: "داده‌های مشتریان محفوظ است و دسترسی‌ها بر اساس نقش کنترل می‌شود.",
  },
  {
    icon: HeartHandshake,
    title: "همراهی بلندمدت",
    text: "وب‌سایت تحویل، پایان کار نیست؛ آغاز مرحله رشد و بهینه‌سازی است.",
  },
];

export default function AboutPage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-border bg-ink py-20 text-white">
        <div className="absolute inset-0 bg-grid opacity-[0.15]" aria-hidden="true" />
        <div className="container-page relative max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs text-white/75">
            درباره تانیور
          </span>
          <h1 className="mt-5 text-3xl leading-[1.4] font-bold sm:text-4xl sm:leading-[1.35]">
            پلتفرمی برای ساختن و نگه‌داشتن وب‌سایت کسب‌وکارهای ایران
          </h1>
          <p className="mt-5 max-w-2xl text-sm leading-8 text-white/65">
            تانیور با یک ایده ساده شروع شد: ساخت وب‌سایت نباید پر از ابهام، تماس‌های پراکنده و
            فایل‌های گم‌شده باشد. کسب‌وکارها فقط باید بدانند چه می‌خواهند؛ بقیه مسیر باید در یک
            سامانه روشن و قابل پیگیری طی شود.
          </p>
        </div>
      </section>

      <section className="container-page grid gap-10 py-20 lg:grid-cols-[1fr_1fr] lg:items-start">
        <Reveal className="space-y-5">
          <h2 className="text-2xl leading-[1.5] text-ink">داستان تانیور</h2>
          <div className="space-y-4 text-sm leading-8 text-muted-foreground">
            <p>
              در سال‌های گذشته، تیم ما ده‌ها وب‌سایت برای کسب‌وکارهای کوچک و متوسط ساخت. هر بار
              همان مشکل تکرار می‌شد: مشتری نمی‌دانست کار در چه مرحله‌ای است و تیم فنی هم درگیر
              پیگیری‌های تکراری بود.
            </p>
            <p>
              تانیور از همین تجربه ساخته شد. امروز مشتری حساب اختصاصی دارد، درخواست خود را ثبت
              می‌کند و وضعیت آن را از «در انتظار بررسی» تا «تکمیل شده» می‌بیند. مدیران تانیور هم
              در یک پنل مدیریت، درخواست‌ها را بررسی، دسته‌بندی و به‌روزرسانی می‌کنند.
            </p>
            <p>
              این نسخه، پایه پلتفرم تانیور است. در ادامه مسیر، مدیریت کامل وب‌سایت‌ها، گزارش‌های
              رشد و سرویس‌های بیشتر به همین پلتفرم اضافه می‌شود.
            </p>
          </div>
        </Reveal>

        <Reveal delay={80} className="space-y-4">
          <div className="rounded-2xl border border-border bg-card p-6">
            <h3 className="text-base font-semibold text-ink">مأموریت ما</h3>
            <p className="mt-2 text-sm leading-8 text-muted-foreground">
              دسترسی کسب‌وکارهای ایرانی به وب‌سایت‌های سریع، امن و فارسی‌پسند را ساده کنیم؛ با
              فرآیندی که برای صاحب کسب‌وکار قابل فهم باشد.
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-brand-soft p-6">
            <h3 className="text-base font-semibold text-ink">چشم‌انداز</h3>
            <p className="mt-2 text-sm leading-8 text-muted-foreground">
              تانیور می‌خواهد مرجع مدیریت وب‌سایت کسب‌وکارها باشد: از ساخت اولیه تا رشد،
              نگهداری و توسعه در یک پلتفرم یکپارچه.
            </p>
          </div>
        </Reveal>
      </section>

      <section className="border-y border-border bg-white/60 py-20">
        <div className="container-page">
          <SectionHeading
            eyebrow="ارزش‌های ما"
            title="چهار اصلی که کار ما را شکل می‌دهد"
            description="این اصول در طراحی محصول و نحوه پاسخ‌گویی تیم تانیور رعایت می‌شود."
          />
          <div className="mt-12 grid gap-4 sm:grid-cols-2">
            {values.map((value, index) => (
              <Reveal
                key={value.title}
                delay={index * 70}
                className="rounded-2xl border border-border bg-card p-6"
              >
                <span className="grid size-11 place-items-center rounded-xl bg-brand-soft text-primary">
                  <value.icon className="size-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-base font-semibold text-ink">{value.title}</h3>
                <p className="mt-2 text-sm leading-7 text-muted-foreground">{value.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-20">
        <div className="rounded-3xl border border-border bg-card p-8 text-center sm:p-12">
          <h2 className="text-2xl leading-[1.5] text-ink">بیایید وب‌سایت شما را شروع کنیم</h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-8 text-muted-foreground">
            حساب مشتری بسازید و درخواست خود را ثبت کنید. کارشناسان تانیور درخواست شما را بررسی
            می‌کنند.
          </p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <Button asChild size="lg">
              <Link href="/register">
                ثبت‌نام و ثبت درخواست
                <ArrowLeft className="size-4" aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/contact">تماس با ما</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
