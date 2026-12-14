import Link from "next/link";
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  ChevronLeft,
  LifeBuoy,
  Mail,
  MapPin,
  Palette,
  Phone,
  Search,
  Server,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Users,
} from "lucide-react";

import { HeroConsole } from "@/components/site/hero-console";
import { ProjectCard } from "@/components/site/project-card";
import { Reveal } from "@/components/site/reveal";
import { SectionHeading } from "@/components/site/section-heading";
import { Button } from "@/components/ui/button";
import {
  advantages,
  faq,
  portfolio,
  services,
  site,
  steps,
  websiteTypes,
} from "@/lib/site";

const serviceIcons = [Palette, ShoppingBag, Building2, Search, LifeBuoy, Server];

export default function HomePage() {
  return (
    <>
      {/* 1. Hero */}
      <section className="relative isolate overflow-hidden bg-ink text-white">
        <div className="absolute inset-0 bg-grid opacity-[0.18]" aria-hidden="true" />
        <div
          className="absolute -top-40 left-1/2 -z-10 h-96 w-[38rem] -translate-x-1/2 rounded-full bg-[#2f5bff]/30 blur-[120px]"
          aria-hidden="true"
        />
        <div
          className="absolute bottom-0 right-0 -z-10 h-72 w-72 rounded-full bg-[#16e0cd]/15 blur-[100px]"
          aria-hidden="true"
        />

        <div className="container-page grid gap-14 py-20 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:py-28">
          <div className="animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs text-white/75">
              <Sparkles className="size-3.5 text-aqua" aria-hidden="true" />
              پلتفرم ساخت و مدیریت وب‌سایت
            </span>

            <h1 className="mt-6 text-[2rem] leading-[1.35] font-bold tracking-tight sm:text-[2.6rem] sm:leading-[1.3] lg:text-[3rem]">
              وب‌سایت کسب‌وکارتان را بسازید؛
              <br />
              <span className="text-gradient">مدیریتش با تانیور.</span>
            </h1>

            <p className="mt-6 max-w-xl text-[0.95rem] leading-8 text-white/65">
              از ثبت درخواست تا تحویل وب‌سایت حرفه‌ای، همه‌چیز در یک پلتفرم روشن. کافی است
              بگویید کسب‌وکارتان چیست و چه وب‌سایتی می‌خواهید؛ تیم تانیور طراحی، توسعه و
              پشتیبانی را انجام می‌دهد و شما پیشرفت کار را از پنل اختصاصی می‌بینید.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg" variant="light">
                <Link href="/register">
                  ثبت‌نام و درخواست وب‌سایت
                  <ArrowLeft className="size-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outlineLight">
                <Link href="/services">مشاهده خدمات تانیور</Link>
              </Button>
            </div>

            <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-white/10 pt-6 text-sm">
              {[
                { label: "ثبت درخواست", value: "در چند دقیقه" },
                { label: "پیگیری وضعیت", value: "آنلاین و شفاف" },
                { label: "پشتیبانی", value: "تیم اختصاصی" },
              ].map((item) => (
                <div key={item.label}>
                  <dt className="text-[0.7rem] text-white/45">{item.label}</dt>
                  <dd className="mt-1 font-medium text-white">{item.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="animate-fade-up lg:justify-self-end" style={{ animationDelay: "120ms" }}>
            <HeroConsole />
          </div>
        </div>
      </section>

      {/* 2. Introduction */}
      <section className="container-page py-20 lg:py-24" aria-labelledby="intro-title">
        <div className="grid gap-12 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
          <Reveal className="space-y-5">
            <SectionHeading
              eyebrow="درباره تانیور"
              align="start"
              title={
                <span id="intro-title">
                  یک پلتفرم برای ساخت و مدیریت وب‌سایت، نه فقط یک آژانس طراحی
                </span>
              }
              description="تانیور جایگزین فرآیندهای پراکنده ساخت وب‌سایت است: درخواست شما در یک سامانه ثبت می‌شود، توسط کارشناسان بررسی می‌شود و تا زمان تحویل و حتی پس از آن، وضعیت آن قابل پیگیری است. کسب‌وکار شما فقط باید رشد کند؛ زیرساخت وب با ما."
            />
            <ul className="space-y-3 text-sm text-muted-foreground">
              {[
                "درخواست شما در یک سامانه رسمی ثبت و بایگانی می‌شود.",
                "هر درخواست وضعیت مشخص دارد؛ از بررسی تا تحویل.",
                "اطلاعات هر مشتری فقط برای خود او و مدیران تانیور قابل مشاهده است.",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                  <span className="leading-7">{item}</span>
                </li>
              ))}
            </ul>
            <Button asChild variant="outline">
              <Link href="/about">
                بیشتر درباره تانیور
                <ChevronLeft className="size-4" aria-hidden="true" />
              </Link>
            </Button>
          </Reveal>

          <div className="grid gap-4 sm:grid-cols-2">
            {[
              {
                title: "فرآیند روشن",
                text: "هر مرحله از درخواست تا تحویل، قابل پیگیری است.",
                icon: CheckCircle2,
              },
              {
                title: "تیم متخصص",
                text: "طراح، برنامه‌نویس و پشتیبان در یک تیم منسجم.",
                icon: Users,
              },
              {
                title: "امنیت و پایداری",
                text: "SSL، پشتیبان‌گیری و پایش دائمی سرویس.",
                icon: ShieldCheck,
              },
              {
                title: "پشتیبانی واقعی",
                text: "پس از تحویل هم در کنار شما هستیم.",
                icon: LifeBuoy,
              },
            ].map((item, index) => (
              <Reveal
                key={item.title}
                delay={index * 70}
                className="card-lift rounded-2xl border border-border bg-card p-5"
              >
                <span className="grid size-10 place-items-center rounded-xl bg-brand-soft text-primary">
                  <item.icon className="size-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-sm font-semibold text-ink">{item.title}</h3>
                <p className="mt-2 text-xs leading-6 text-muted-foreground">{item.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Services */}
      <section className="border-y border-border bg-white/60 py-20 lg:py-24" aria-labelledby="services-title">
        <div className="container-page">
          <SectionHeading
            eyebrow="خدمات تانیور"
            title={<span id="services-title">از طراحی تا نگهداری، همه در یک تیم</span>}
            description="خدمات تانیور برای پوشش کامل چرخه عمر وب‌سایت کسب‌وکار شما طراحی شده است."
          />
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service, index) => {
              const Icon = serviceIcons[index] ?? Palette;
              return (
                <Reveal
                  key={service.title}
                  delay={index * 60}
                  className="card-lift rounded-2xl border border-border bg-card p-6"
                >
                  <span className="grid size-11 place-items-center rounded-xl bg-gradient-to-br from-[#eef2ff] to-[#e8fbf8] text-primary">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 text-base font-semibold text-ink">{service.title}</h3>
                  <p className="mt-2 text-sm leading-7 text-muted-foreground">
                    {service.description}
                  </p>
                </Reveal>
              );
            })}
          </div>
          <div className="mt-10 text-center">
            <Button asChild variant="outline">
              <Link href="/services">
                جزئیات کامل خدمات
                <ChevronLeft className="size-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* 4. Website types */}
      <section className="container-page py-20 lg:py-24" aria-labelledby="types-title">
        <SectionHeading
          eyebrow="انواع وب‌سایت"
          title={<span id="types-title">برای هر کسب‌وکار، یک نوع وب‌سایت مناسب</span>}
          description="در زمان ثبت درخواست فقط نوع وب‌سایت خود را انتخاب می‌کنید. انتخاب فناوری، ساختار و ماژول‌ها کار تیم تانیور است."
        />
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {websiteTypes.map((type, index) => (
            <Reveal
              key={type.value}
              delay={index * 50}
              className="flex items-start gap-3 rounded-2xl border border-border bg-card p-5"
            >
              <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-lg bg-secondary text-primary">
                <Building2 className="size-4" aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-sm font-semibold text-ink">{type.label}</h3>
                <p className="mt-1.5 text-xs leading-6 text-muted-foreground">
                  {type.description}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* 5. How it works */}
      <section className="bg-ink py-20 text-white lg:py-24" aria-labelledby="how-title">
        <div className="container-page">
          <SectionHeading
            tone="dark"
            eyebrow="چطور کار می‌کند"
            title={<span id="how-title">چهار قدم از ایده تا وب‌سایت آماده</span>}
            description="ثبت درخواست، بررسی کارشناسی، ساخت و تحویل. در هر مرحله می‌دانید درخواست شما کجاست."
          />
          <ol className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, index) => (
              <Reveal
                as="li"
                key={step.title}
                delay={index * 80}
                className="relative rounded-2xl border border-white/10 bg-white/[0.04] p-6"
              >
                <span className="text-xs font-medium text-aqua">
                  قدم {["اول", "دوم", "سوم", "چهارم"][index]}
                </span>
                <h3 className="mt-3 text-base font-semibold text-white">{step.title}</h3>
                <p className="mt-2 text-sm leading-7 text-white/60">{step.description}</p>
                <span
                  className="absolute -top-3 left-4 grid size-7 place-items-center rounded-full bg-gradient-to-br from-[#2f5bff] to-[#16bfae] text-xs font-bold text-white"
                  aria-hidden="true"
                >
                  {index + 1}
                </span>
              </Reveal>
            ))}
          </ol>
          <div className="mt-10 flex justify-center">
            <Button asChild variant="light">
              <Link href="/register">
                شروع کنید
                <ArrowLeft className="size-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* 6. Why TANIOR */}
      <section className="container-page py-20 lg:py-24" aria-labelledby="why-title">
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <SectionHeading
            align="start"
            eyebrow="چرا تانیور"
            title={<span id="why-title">تفاوت تانیور در نظم و پیوستگی کار است</span>}
            description="وب‌سایت شما یک پروژه یک‌باره نیست. تانیور زیرساخت، طراحی و پشتیبانی را در یک سامانه یکپارچه نگه می‌دارد."
            className="lg:sticky lg:top-24 lg:self-start"
          />
          <div className="grid gap-4 sm:grid-cols-2">
            {advantages.map((item, index) => (
              <Reveal
                key={item.title}
                delay={index * 50}
                className="rounded-2xl border border-border bg-card p-5"
              >
                <h3 className="flex items-center gap-2 text-sm font-semibold text-ink">
                  <CheckCircle2 className="size-4 text-emerald-500" aria-hidden="true" />
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-7 text-muted-foreground">
                  {item.description}
                </p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Portfolio */}
      <section className="border-y border-border bg-white/60 py-20 lg:py-24" aria-labelledby="portfolio-title">
        <div className="container-page">
          <SectionHeading
            eyebrow="نمونه‌کارها"
            title={<span id="portfolio-title">برخی از وب‌سایت‌هایی که ساخته‌ایم</span>}
            description="هر پروژه با توجه به مدل کسب‌وکار مشتری طراحی و توسعه داده شده است."
          />
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {portfolio.map((project, index) => (
              <Reveal key={project.title} delay={index * 60}>
                <ProjectCard {...project} />
              </Reveal>
            ))}
          </div>
          <div className="mt-10 text-center">
            <Button asChild variant="outline">
              <Link href="/portfolio">
                مشاهده همه نمونه‌کارها
                <ChevronLeft className="size-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* 8. CTA */}
      <section className="container-page py-20 lg:py-24">
        <Reveal className="relative overflow-hidden rounded-3xl bg-gradient-to-tr from-[#1b2a6b] via-[#2f5bff] to-[#0f8f83] p-8 sm:p-12">
          <div className="absolute inset-0 bg-dots opacity-30" aria-hidden="true" />
          <div className="relative flex flex-col items-start gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl space-y-3 text-white">
              <h2 className="text-2xl leading-[1.5] font-bold sm:text-3xl">
                آماده‌اید وب‌سایت کسب‌وکارتان ساخته شود؟
              </h2>
              <p className="text-sm leading-8 text-white/80">
                حساب مشتری بسازید، درخواست خود را ثبت کنید و پیشرفت کار را از پنل پیگیری کنید.
                ثبت درخواست و بررسی اولیه رایگان است.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg" variant="light">
                <Link href="/register">
                  ساخت حساب و ثبت درخواست
                  <ArrowLeft className="size-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outlineLight">
                <Link href="/login">حساب دارم، وارد می‌شوم</Link>
              </Button>
            </div>
          </div>
        </Reveal>
      </section>

      {/* 9. FAQ */}
      <section className="container-page pb-20" aria-labelledby="faq-title">
        <div className="grid gap-10 lg:grid-cols-[0.7fr_1.3fr]">
          <SectionHeading
            align="start"
            eyebrow="پرسش‌های متداول"
            title={<span id="faq-title">پاسخ چند پرسش رایج</span>}
          />
          <div className="divide-y divide-border rounded-2xl border border-border bg-card">
            {faq.map((item) => (
              <details key={item.question} className="group px-5 py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-medium text-ink">
                  {item.question}
                  <ChevronLeft
                    className="size-4 shrink-0 text-muted-foreground transition-transform group-open:-rotate-90"
                    aria-hidden="true"
                  />
                </summary>
                <p className="mt-3 text-sm leading-7 text-muted-foreground">{item.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* 10. Contact */}
      <section className="border-t border-border bg-white/60 py-20" aria-labelledby="contact-title">
        <div className="container-page grid gap-10 lg:grid-cols-[1fr_1fr] lg:items-center">
          <div className="space-y-4">
            <SectionHeading
              align="start"
              eyebrow="تماس با ما"
              title={<span id="contact-title">سؤالی دارید؟ با تانیور در تماس باشید</span>}
              description="اگر مطمئن نیستید چه وب‌سایتی مناسب کسب‌وکار شماست، با ما صحبت کنید. کارشناسان تانیور راهنمایی می‌کنند."
            />
            <Button asChild>
              <Link href="/contact">
                صفحه تماس با ما
                <ChevronLeft className="size-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              {
                icon: Phone,
                title: "تلفن",
                value: site.contact.phone,
                href: `tel:${site.contact.phoneHref}`,
              },
              {
                icon: Mail,
                title: "ایمیل",
                value: site.contact.email,
                href: `mailto:${site.contact.email}`,
              },
              { icon: MapPin, title: "آدرس", value: site.contact.address },
              { icon: Users, title: "ساعات پاسخگویی", value: site.contact.hours },
            ].map((item) => (
              <div key={item.title} className="rounded-2xl border border-border bg-card p-5">
                <span className="grid size-9 place-items-center rounded-lg bg-brand-soft text-primary">
                  <item.icon className="size-4" aria-hidden="true" />
                </span>
                <p className="mt-3 text-xs text-muted-foreground">{item.title}</p>
                {item.href ? (
                  <a
                    href={item.href}
                    dir={item.title === "تلفن" ? "ltr" : undefined}
                    className="mt-1 block text-sm font-medium text-ink hover:text-primary"
                  >
                    {item.value}
                  </a>
                ) : (
                  <p className="mt-1 text-sm leading-7 font-medium text-ink">{item.value}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
