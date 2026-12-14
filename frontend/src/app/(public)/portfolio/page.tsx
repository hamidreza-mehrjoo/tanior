import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { ProjectCard } from "@/components/site/project-card";
import { Reveal } from "@/components/site/reveal";
import { Button } from "@/components/ui/button";
import { portfolio } from "@/lib/site";

export const metadata: Metadata = {
  title: "نمونه‌کارها",
  description: "نمونه وب‌سایت‌های فروشگاهی، شرکتی، املاک و خدماتی که تیم تانیور طراحی کرده است.",
};

export default function PortfolioPage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-border bg-ink py-20 text-white">
        <div className="absolute inset-0 bg-grid opacity-[0.15]" aria-hidden="true" />
        <div className="container-page relative max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs text-white/75">
            نمونه‌کارهای تانیور
          </span>
          <h1 className="mt-5 text-3xl leading-[1.4] font-bold sm:text-4xl sm:leading-[1.35]">
            پروژه‌هایی که با کسب‌وکار مشتری طراحی شده‌اند
          </h1>
          <p className="mt-5 max-w-2xl text-sm leading-8 text-white/65">
            هر وب‌سایت بر اساس هدف کسب‌وکار طراحی می‌شود؛ نه از روی یک قالب آماده. این‌ها چند
            نمونه از پروژه‌های تانیور هستند.
          </p>
        </div>
      </section>

      <section className="container-page py-20">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {portfolio.map((project, index) => (
            <Reveal key={project.title} delay={index * 60}>
              <ProjectCard {...project} />
            </Reveal>
          ))}
        </div>

        <div className="mt-14 rounded-3xl border border-border bg-card p-8 text-center sm:p-12">
          <h2 className="text-2xl leading-[1.5] text-ink">پروژه بعدی می‌تواند مال شما باشد</h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-8 text-muted-foreground">
            درخواست خود را ثبت کنید تا درباره هدف، مخاطب و نیازهای وب‌سایت شما صحبت کنیم.
          </p>
          <Button asChild size="lg" className="mt-6">
            <Link href="/register">
              ثبت درخواست وب‌سایت
              <ArrowLeft className="size-4" aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </section>
    </>
  );
}
