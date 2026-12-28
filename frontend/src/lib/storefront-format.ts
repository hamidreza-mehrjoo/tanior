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
  if (purity === 999) return "۲۴ عیار";
  if (purity === 750) return "۱۸ عیار";
  return toPersianDigits(purity);
}

/** Converts a rial amount from the API to tomans with Persian digits. */
export function formatGoldPrice(rial: number | null | undefined): string {
  if (!rial || rial <= 0) return "—";
  const toman = Math.round(rial / 10);
  return `${toPersianDigits(toman.toLocaleString("en-US").replace(/,/g, "٬"))} تومان`;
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
