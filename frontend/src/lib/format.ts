import type { ProjectStatus, RequestStatus, StoreStatus } from "./types";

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

const shortDateFormatter = new Intl.DateTimeFormat("fa-IR", {
  year: "numeric",
  month: "numeric",
  day: "numeric",
});

/** Persian calendar date in the short form ۱۴۰۵/۹/۲۳. */
export function formatShortDate(value?: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return shortDateFormatter.format(date);
}

/** Number with Persian digits and a separator every three digits. */
export function formatNumber(amount?: number | string | null): string {
  if (amount === null || amount === undefined || amount === "") return "";
  const value = Number(amount);
  if (!Number.isFinite(value)) return "";
  return toPersianDigits(new Intl.NumberFormat("en-US").format(value));
}

/** Amount in tomans with Persian digits and thousands separators. */
export function formatToman(amount?: number | null): string {
  const value = Number(amount ?? 0);
  if (Number.isNaN(value)) return "—";
  return `${formatNumber(value)} تومان`;
}

/** Convert Persian/Arabic digits to Latin digits and keep only digits. */
export function toLatinDigits(input: string): string {
  return input
    .replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)))
    .replace(/[^\d]/g, "");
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

type BadgeVariant = "default" | "secondary" | "outline" | "soft" | "success" | "warning" | "danger" | "info";

export const statusVariant: Record<RequestStatus, BadgeVariant> = {
  pending_review: "warning",
  under_review: "info",
  reviewed: "soft",
  approved: "success",
  rejected: "danger",
  cancelled: "secondary",
};

export const projectStatusVariant: Record<ProjectStatus, BadgeVariant> = {
  pending: "secondary",
  planning: "info",
  designing: "soft",
  developing: "warning",
  testing: "info",
  ready_for_delivery: "default",
  completed: "success",
  cancelled: "danger",
};

export const storeStatusVariant: Record<StoreStatus, BadgeVariant> = {
  active: "success",
  inactive: "danger",
};
