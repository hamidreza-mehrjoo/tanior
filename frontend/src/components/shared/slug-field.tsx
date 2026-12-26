"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";

import { Field } from "@/components/shared/field";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";
import { useSiteUrl } from "@/lib/site-url";
import { cn } from "@/lib/utils";

export type SlugStatus = "idle" | "checking" | "invalid" | "available" | "taken" | "error";

export const TAKEN_SLUG_MESSAGE = "این نشانی وب سایت قبلا وجود دارد";
const INVALID_SLUG_MESSAGE =
  "نشانی فقط می‌تواند حروف کوچک انگلیسی، عدد و یک خط تیره بین کلمات داشته باشد.";

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Lowercase, spaces to dash, remove invalid chars, one dash between words. */
export function sanitizeSlug(value: string): string {
  return value
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-+/, "")
    .slice(0, 150);
}

export function SlugField({
  id,
  label = "نشانی وب‌سایت",
  value,
  onChange,
  onStatusChange,
}: {
  id: string;
  label?: string;
  value: string;
  onChange: (value: string) => void;
  onStatusChange?: (status: SlugStatus) => void;
}) {
  const [status, setStatus] = useState<SlugStatus>("idle");
  const siteUrl = useSiteUrl(value || "example-site");

  const updateStatus = (next: SlugStatus) => {
    setStatus(next);
    onStatusChange?.(next);
  };

  useEffect(() => {
    if (!value) {
      updateStatus("idle");
      return;
    }

    if (!SLUG_PATTERN.test(value)) {
      updateStatus("invalid");
      return;
    }

    const controller = new AbortController();
    updateStatus("checking");

    const timer = window.setTimeout(async () => {
      try {
        const response = await api.get<{
          data: { slug: string; valid: boolean; available: boolean };
        }>(`/stores/check-slug?slug=${encodeURIComponent(value)}`, controller.signal);

        if (controller.signal.aborted) return;

        if (!response.data.valid) updateStatus("invalid");
        else if (response.data.available) updateStatus("available");
        else updateStatus("taken");
      } catch (error) {
        if (controller.signal.aborted) return;
        if (error instanceof DOMException && error.name === "AbortError") return;
        updateStatus("error");
      }
    }, 500);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  const error =
    status === "invalid"
      ? INVALID_SLUG_MESSAGE
      : status === "taken"
        ? TAKEN_SLUG_MESSAGE
        : status === "error"
          ? "بررسی نشانی انجام نشد. دوباره تلاش کنید."
          : undefined;

  return (
    <Field label={label} htmlFor={id} error={error} hint={`آدرس سایت: ${siteUrl}`} required>
      <div className="relative">
        <Input
          id={id}
          dir="ltr"
          value={value}
          onChange={(event) => onChange(sanitizeSlug(event.target.value))}
          placeholder="example-site"
          autoComplete="off"
          spellCheck={false}
          aria-invalid={status === "invalid" || status === "taken"}
          className={cn(
            "pr-9",
            (status === "available" || status === "taken") && "border-2",
            status === "available" && "border-emerald-500 focus-visible:ring-emerald-500/30",
            status === "taken" && "border-red-500 focus-visible:ring-red-500/30",
          )}
        />
        <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2">
          {status === "checking" ? (
            <Loader2 className="size-4 animate-spin text-muted-foreground" aria-hidden="true" />
          ) : status === "available" ? (
            <CheckCircle2 className="size-4 text-emerald-600" aria-hidden="true" />
          ) : status === "taken" || status === "invalid" ? (
            <XCircle className="size-4 text-red-600" aria-hidden="true" />
          ) : null}
        </span>
      </div>
      {status === "available" ? (
        <p className="text-xs text-emerald-600" role="status">
          این نشانی آزاد است.
        </p>
      ) : null}
    </Field>
  );
}
