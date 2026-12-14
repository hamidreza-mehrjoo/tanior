import { cn } from "@/lib/utils";

/**
 * Subtle entrance animation. Content is always rendered (never hidden behind
 * JavaScript observers), so the page stays readable without JS and for crawlers.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  as: Tag = "div",
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  as?: "div" | "section" | "li" | "article";
}) {
  return (
    <Tag
      className={cn("animate-fade-up motion-reduce:animate-none", className)}
      style={{ animationDelay: `${delay}ms` }}
    >
      {children}
    </Tag>
  );
}
