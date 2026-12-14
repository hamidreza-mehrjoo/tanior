import { ArrowUpLeft } from "lucide-react";

import { cn } from "@/lib/utils";

export function ProjectCard({
  title,
  category,
  summary,
  tone,
}: {
  title: string;
  category: string;
  summary: string;
  tone: string;
}) {
  return (
    <article className="card-lift group overflow-hidden rounded-2xl border border-border bg-card">
      <div className={cn("relative h-44 overflow-hidden bg-gradient-to-br", tone)}>
        <div className="absolute inset-0 bg-dots opacity-40" aria-hidden="true" />
        <div className="absolute inset-x-5 top-5 rounded-xl border border-white/25 bg-white/12 p-3 backdrop-blur-sm">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="size-1.5 rounded-full bg-white/70" />
            <span className="size-1.5 rounded-full bg-white/45" />
            <span className="size-1.5 rounded-full bg-white/30" />
          </div>
          <div className="mt-2 space-y-1.5" aria-hidden="true">
            <div className="h-2 w-2/3 rounded-full bg-white/60" />
            <div className="h-1.5 w-full rounded-full bg-white/30" />
            <div className="h-1.5 w-4/5 rounded-full bg-white/25" />
          </div>
        </div>
        <div className="absolute inset-x-5 bottom-4 flex items-end justify-between">
          <span className="rounded-full bg-black/25 px-2.5 py-1 text-[0.65rem] text-white">
            {category}
          </span>
          <span className="grid size-8 place-items-center rounded-full bg-white/20 text-white opacity-0 transition-opacity group-hover:opacity-100">
            <ArrowUpLeft className="size-4" aria-hidden="true" />
          </span>
        </div>
      </div>
      <div className="space-y-2 p-5">
        <h3 className="text-base font-semibold text-ink">{title}</h3>
        <p className="text-sm leading-7 text-muted-foreground">{summary}</p>
      </div>
    </article>
  );
}
