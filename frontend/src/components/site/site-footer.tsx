import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";

import { Logo } from "@/components/brand/logo";
import { navigation, services, site } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="border-t border-white/10 bg-ink text-white/70">
      <div className="container-page grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div className="space-y-4">
          <Logo variant="light" />
          <p className="max-w-xs text-sm leading-7">{site.description}</p>
          <div className="flex flex-wrap gap-2 pt-1">
            {site.social.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className="rounded-lg border border-white/15 px-3 py-1.5 text-xs text-white/70 transition-colors hover:border-white/35 hover:text-white"
              >
                {item.label}
              </a>
            ))}
          </div>
        </div>

        <nav aria-label="لینک‌های سایت" className="space-y-3 text-sm">
          <h2 className="text-sm font-semibold text-white">صفحات</h2>
          {navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="block transition-colors hover:text-white"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="space-y-3 text-sm">
          <h2 className="text-sm font-semibold text-white">خدمات</h2>
          {services.slice(0, 5).map((service) => (
            <Link
              key={service.title}
              href="/services"
              className="block transition-colors hover:text-white"
            >
              {service.title}
            </Link>
          ))}
        </div>

        <div className="space-y-3 text-sm">
          <h2 className="text-sm font-semibold text-white">تماس با تانیور</h2>
          <a
            href={`tel:${site.contact.phoneHref}`}
            className="flex items-center gap-2 transition-colors hover:text-white"
          >
            <Phone className="size-4 text-aqua" aria-hidden="true" />
            <span dir="ltr">{site.contact.phone}</span>
          </a>
          <a
            href={`mailto:${site.contact.email}`}
            className="flex items-center gap-2 transition-colors hover:text-white"
          >
            <Mail className="size-4 text-aqua" aria-hidden="true" />
            <span dir="ltr">{site.contact.email}</span>
          </a>
          <p className="flex items-start gap-2 leading-7">
            <MapPin className="mt-1 size-4 shrink-0 text-aqua" aria-hidden="true" />
            {site.contact.address}
          </p>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-page flex flex-col items-center justify-between gap-3 py-6 text-xs text-white/50 sm:flex-row">
          <p>© {new Date().getFullYear()} تانیور. همه حقوق محفوظ است.</p>
          <div className="flex items-center gap-4">
            <Link href="/dashboard" className="transition-colors hover:text-white">
              پنل مشتریان
            </Link>
            <Link href="/admin/login" className="transition-colors hover:text-white">
              ورود مدیران
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
