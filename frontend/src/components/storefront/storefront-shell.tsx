import Link from "next/link";
import { Gem, Sparkles } from "lucide-react";

import { toPersianDigits } from "@/lib/format";

export function StorefrontShell({
  shopName,
  storeSlug,
  children,
}: {
  shopName: string;
  storeSlug: string;
  children: React.ReactNode;
}) {
  return (
    <div dir="rtl" className="flex min-h-dvh flex-col bg-[#fbf8f2] font-sans text-[#1c1917]">
      <header className="sticky top-0 z-40 border-b border-[#e9dfcc] bg-[#fbf8f2]/92 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <Link href={`/shop/${storeSlug}`} className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-full bg-gradient-to-br from-[#d4a94a] to-[#a67c1c] text-white shadow-[0_10px_24px_-12px_rgba(166,124,28,0.9)]">
              <Gem className="size-5" aria-hidden="true" />
            </span>
            <span className="flex flex-col leading-none">
              <span className="text-base font-bold text-[#1c1917]">{shopName}</span>
              <span className="mt-1 text-[0.62rem] tracking-[0.24em] text-[#9a7b3a]">
                GOLD GALLERY
              </span>
            </span>
          </Link>

          <nav aria-label="ناوبری فروشگاه" className="flex items-center gap-1 text-sm">
            <Link
              href={`/shop/${storeSlug}`}
              className="rounded-full px-3 py-2 text-[#57534e] transition-colors hover:bg-[#f1e8d8] hover:text-[#1c1917] sm:px-3.5"
            >
              خانه
            </Link>
            <Link
              href={`/shop/${storeSlug}#products`}
              className="rounded-full px-3 py-2 text-[#57534e] transition-colors hover:bg-[#f1e8d8] hover:text-[#1c1917] sm:px-3.5"
            >
              محصولات
            </Link>
            <Link
              href={`/shop/${storeSlug}#categories`}
              className="hidden rounded-full px-3.5 py-2 text-[#57534e] transition-colors hover:bg-[#f1e8d8] hover:text-[#1c1917] sm:inline-flex"
            >
              دسته‌بندی‌ها
            </Link>
          </nav>
        </div>
      </header>

      <main id="main" className="flex-1">
        {children}
      </main>

      <footer className="border-t border-[#e9dfcc] bg-[#fffdf9]">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-3 px-5 py-8 text-xs text-[#78716c] sm:flex-row sm:px-8">
          <p>
            © {toPersianDigits(new Date().getFullYear())} {shopName} — همه حقوق محفوظ است.
          </p>
          <Link href="/" className="flex items-center gap-1.5 transition-colors hover:text-[#8a6417]">
            <Sparkles className="size-3.5 text-[#b08a3e]" aria-hidden="true" />
            ساخته‌شده با تانیور
          </Link>
        </div>
      </footer>
    </div>
  );
}
