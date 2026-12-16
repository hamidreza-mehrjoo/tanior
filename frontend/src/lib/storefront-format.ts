import { formatNumber, toPersianDigits } from "./format";

const currencyLabels: Record<string, string> = {
  IRT: "تومان",
  USD: "دلار",
  EUR: "یورو",
};

export function currencyLabel(currency: string): string {
  return currencyLabels[currency.toUpperCase()] ?? currency.toUpperCase();
}

/** Keeps the stored decimal places, e.g. 4.250 → ۴.۲۵۰. */
export function formatDecimal(value: string | number): string {
  const raw = String(value);
  const [intPart, decimalPart] = raw.split(".");
  const formattedInt = formatNumber(intPart);
  return decimalPart ? `${formattedInt}.${toPersianDigits(decimalPart)}` : formattedInt;
}

export function formatWeight(weight: string | number): string {
  return `${formatDecimal(weight)} گرم`;
}

export function formatPurity(purity: number): string {
  return `${toPersianDigits(purity)} هزارم`;
}

export function formatWorkmanship(
  type: string,
  value: string | number,
  currency: string,
): string {
  if (type === "percentage") return `${formatDecimal(value)}٪`;
  if (type === "per_gram") {
    return `${formatDecimal(value)} ${currencyLabel(currency)} به ازای هر گرم`;
  }
  return `${formatDecimal(value)} ${currencyLabel(currency)}`;
}
