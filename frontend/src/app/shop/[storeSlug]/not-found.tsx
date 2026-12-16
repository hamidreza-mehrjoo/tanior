import Link from "next/link";
import { Gem } from "lucide-react";

export default function StorefrontNotFound() {
  return (
    <div
      dir="rtl"
      className="grid min-h-dvh place-items-center bg-[#fbf8f2] px-5 font-sans text-[#1c1917]"
    >
      <div className="max-w-md text-center">
        <span className="mx-auto grid size-16 place-items-center rounded-full bg-gradient-to-br from-[#d4a94a] to-[#a67c1c] text-white shadow-[0_18px_36px_-18px_rgba(166,124,28,0.9)]">
          <Gem className="size-7" aria-hidden="true" />
        </span>
        <h1 className="mt-5 text-2xl font-bold">فروشگاه پیدا نشد</h1>
        <p className="mt-3 text-sm leading-7 text-[#78716c]">
          این فروشگاه وجود ندارد یا در حال حاضر فعال نیست.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex h-11 items-center rounded-xl bg-[#8a6417] px-5 text-sm font-medium text-white transition hover:brightness-110"
        >
          بازگشت به تانیور
        </Link>
      </div>
    </div>
  );
}
