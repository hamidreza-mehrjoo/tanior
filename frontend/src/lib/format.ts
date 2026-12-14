import type { RequestStatus } from "./types";

const dateFormatter = new Intl.DateTimeFormat("fa-IR", {
  year: "numeric",
  month: "long",
  day: "numeric",
});

const dateTimeFormatter = new Intl.DateTimeFormat("fa-IR", {
  year: "numeric",
  month: "long",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

export function formatDate(value?: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return dateFormatter.format(date);
}

export function formatDateTime(value?: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return dateTimeFormatter.format(date);
}

export function toPersianDigits(input: string | number): string {
  return String(input).replace(/\d/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)]);
}

export const statusVariant: Record<
  RequestStatus,
  "default" | "secondary" | "outline" | "soft" | "success" | "warning" | "danger" | "info"
> = {
  pending: "warning",
  reviewing: "info",
  accepted: "soft",
  rejected: "danger",
  in_progress: "secondary",
  completed: "success",
};
