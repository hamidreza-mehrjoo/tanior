import Link from "next/link";

import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "relative grid size-10 place-items-center overflow-hidden rounded-xl bg-gradient-to-br from-[#2f5bff] via-[#4358f0] to-[#16bfae] shadow-[0_10px_24px_-12px_rgba(47,91,255,0.9)]",
        className,
      )}
      aria-hidden="true"
    >
      <svg viewBox="0 0 32 32" className="size-6 text-white" fill="none">
        <path
          d="M7 10.5h18"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <path
          d="M16 10.5V24"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <path
          d="M22.5 17.5 26 24"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          opacity="0.75"
        />
      </svg>
      <span className="pointer-events-none absolute -top-3 -left-3 size-6 rounded-full bg-white/30 blur-md" />
    </span>
  );
}

export function Logo({
  className,
  variant = "dark",
  href = "/",
}: {
  className?: string;
  variant?: "dark" | "light";
  href?: string;
}) {
  return (
    <Link
      href={href}
      className={cn("group flex items-center gap-2.5", className)}
      aria-label="تانیور، صفحه اصلی"
    >
      <LogoMark />
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "text-lg font-bold tracking-tight",
            variant === "light" ? "text-white" : "text-ink",
          )}
        >
          تانیور
        </span>
        <span
          className={cn(
            "mt-1 text-[0.6rem] tracking-[0.32em]",
            variant === "light" ? "text-white/55" : "text-muted-foreground",
          )}
        >
          TANIOR
        </span>
      </span>
    </Link>
  );
}
