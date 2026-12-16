"use client";

import { CalendarDays } from "lucide-react";
import DatePicker from "react-multi-date-picker";
import DateObject from "react-date-object";
import gregorian from "react-date-object/calendars/gregorian";
import gregorian_en from "react-date-object/locales/gregorian_en";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";

import { cn } from "@/lib/utils";

const inputClass =
  "h-11 w-full min-w-0 rounded-xl border border-input bg-white py-2 pe-10 ps-3.5 text-sm text-ink transition-colors outline-none placeholder:text-muted-foreground/70 focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-ring/25 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50";

export function JalaliDatePicker({
  id,
  value,
  onChange,
  placeholder = "۱۴۰۵/۰۱/۰۱",
  className,
}: {
  /** Gregorian ISO date (YYYY-MM-DD) or an empty string. */
  id?: string;
  value: string;
  onChange: (isoDate: string) => void;
  placeholder?: string;
  className?: string;
}) {
  const dateObject = value
    ? new DateObject({ date: value, calendar: gregorian, locale: gregorian_en }).convert(
        persian,
        persian_fa,
      )
    : "";

  return (
    <div className={cn("relative w-full", className)}>
      <CalendarDays
        className="pointer-events-none absolute end-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
        aria-hidden="true"
      />
      <DatePicker
        id={id}
        value={dateObject}
        onChange={(date) => {
          if (!date) {
            onChange("");
            return;
          }
          const selected = Array.isArray(date) ? date[0] : date;
          if (!selected) {
            onChange("");
            return;
          }
          onChange(
            (selected as DateObject).convert(gregorian, gregorian_en).format("YYYY-MM-DD"),
          );
        }}
        calendar={persian}
        locale={persian_fa}
        format="YYYY/MM/DD"
        calendarPosition="bottom-right"
        containerClassName="w-full"
        inputClass={inputClass}
        editable
        portal
        style={{ direction: "rtl" }}
      />
    </div>
  );
}
