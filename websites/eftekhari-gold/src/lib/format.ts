const PERSIAN_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];

export function toPersianDigits(value: string | number): string {
  return String(value).replace(/[0-9]/g, (digit) => PERSIAN_DIGITS[Number(digit)]);
}

/** Keeps stored decimal places, e.g. 4.250 → ۴.۲۵۰, and groups thousands. */
export function formatDecimal(value: string | number): string {
  const raw = String(value ?? "");
  const [intPart, decimalPart] = raw.split(".");
  const negative = intPart.startsWith("-");
  const digits = negative ? intPart.slice(1) : intPart;
  const grouped = digits.replace(/\B(?=(\d{3})+(?!\d))/g, "٬");
  const decimal = decimalPart ? `.${decimalPart}` : "";
  return toPersianDigits(`${negative ? "-" : ""}${grouped}${decimal}`);
}

export function formatWeight(weight: string | number): string {
  return `${formatDecimal(weight)} گرم`;
}

/** Only 18k (750) and 24k (999) are shown as karat. */
export function formatPurity(purity: number | string): string {
  const value = Number(purity);
  if (value === 999) return "۲۴ عیار";
  if (value === 750) return "۱۸ عیار";
  return `${toPersianDigits(purity)} هزارم`;
}

/** Drops zero digits after the decimal point, e.g. 14.000 → ۱۴ and 16.500 → ۱۶.۵. */
function trimDecimal(value: string | number): string {
  const raw = String(value ?? "");
  if (!raw.includes(".")) return formatDecimal(raw);
  const trimmed = raw.replace(/\.?0+$/, "");
  return formatDecimal(trimmed === "" || trimmed === "-" ? "0" : trimmed);
}

export function formatWorkmanship(type: string, value: string | number, currency: string): string {
  if (type === "percentage") return `${trimDecimal(value)}٪`;
  const label =
    currency === "IRT" ? "تومان" : currency === "USD" ? "دلار" : currency === "EUR" ? "یورو" : currency;
  if (type === "per_gram") return `${trimDecimal(value)} ${label} به ازای هر گرم`;
  return `${trimDecimal(value)} ${label}`;
}

export function formatGoldPrice(rial: number | null | undefined): string {
  if (!rial || rial <= 0) return "—";
  const toman = Math.round(rial / 10);
  return `${toPersianDigits(toman.toLocaleString("en-US").replace(/,/g, "٬"))} تومان`;
}

export function telHref(phone: string): string {
  const latin = phone
    .replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)));
  return `tel:${latin.replace(/[^0-9+]/g, "")}`;
}
