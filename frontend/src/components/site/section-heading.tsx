import { cn } from "@/lib/utils";

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
  tone = "light",
  className,
}: {
  eyebrow: string;
  title: React.ReactNode;
  description?: string;
  align?: "center" | "start";
  tone?: "light" | "dark";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-3",
        align === "center" ? "items-center text-center" : "items-start text-start",
        className,
      )}
    >
      <span
        className={cn(
          "inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium",
          tone === "dark"
            ? "border-white/15 bg-white/5 text-white/75"
            : "border-border bg-card text-muted-foreground",
        )}
      >
        <span className="size-1.5 rounded-full bg-aqua" aria-hidden="true" />
        {eyebrow}
      </span>
      <h2
        className={cn(
          "max-w-2xl text-2xl leading-[1.5] sm:text-3xl sm:leading-[1.45]",
          tone === "dark" ? "text-white" : "text-ink",
        )}
      >
        {title}
      </h2>
      {description ? (
        <p
          className={cn(
            "max-w-2xl text-sm leading-8 sm:text-[0.95rem]",
            tone === "dark" ? "text-white/65" : "text-muted-foreground",
          )}
        >
          {description}
        </p>
      ) : null}
    </div>
  );
}
