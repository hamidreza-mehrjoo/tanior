"use client";

import * as React from "react";
import { Check, ChevronDown } from "lucide-react";

import { cn } from "@/lib/utils";

interface SelectOption {
  value: string;
  label: React.ReactNode;
  disabled?: boolean;
}

interface NativeSelectProps {
  className?: string;
  children?: React.ReactNode;
  value?: string | number | readonly string[];
  onChange?: (event: { target: { value: string } }) => void;
  id?: string;
  disabled?: boolean;
  name?: string;
  required?: boolean;
  "aria-label"?: string;
  "aria-labelledby"?: string;
}

function NativeSelect({
  className,
  children,
  value,
  onChange,
  id,
  disabled,
  ...rest
}: NativeSelectProps) {
  const [open, setOpen] = React.useState(false);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const autoWidth = Boolean(className && /(^|\s)w-/.test(className));

  const options = React.Children.toArray(children).flatMap((child): SelectOption[] => {
    if (!React.isValidElement<{ value?: string | number; disabled?: boolean; children?: React.ReactNode }>(child)) {
      return [];
    }
    if (child.type !== "option") return [];
    return [
      {
        value: String(child.props.value ?? ""),
        label: child.props.children,
        disabled: child.props.disabled,
      },
    ];
  });

  const selected = options.find((option) => option.value === String(value ?? "")) ?? options[0];

  React.useEffect(() => {
    if (!open) return;
    const handleClick = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className={cn("relative", autoWidth ? "inline-block" : "w-full")}>
      <button
        type="button"
        {...rest}
        id={id}
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          "h-11 min-w-0 cursor-pointer appearance-none rounded-xl border border-input bg-white px-3.5 py-2 pe-9 text-right text-sm text-foreground transition-colors outline-none focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-ring/25 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/15",
          autoWidth ? "w-auto" : "w-full",
          open && "border-primary ring-3 ring-ring/25",
          !selected && "text-muted-foreground",
          className,
        )}
      >
        <span className="block truncate">{selected?.label ?? "انتخاب کنید"}</span>
      </button>
      <ChevronDown
        className={cn(
          "pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground transition-transform",
          open && "rotate-180",
        )}
        aria-hidden="true"
      />
      {open ? (
        <ul
          role="listbox"
          className="absolute z-50 mt-1 max-h-64 w-full overflow-auto rounded-xl border border-input bg-white p-1 shadow-lg"
        >
          {options.map((option) => {
            const active = option.value === String(value ?? "");
            return (
              <li key={option.value}>
                <button
                  type="button"
                  role="option"
                  aria-selected={active}
                  disabled={option.disabled}
                  onClick={() => {
                    onChange?.({ target: { value: option.value } });
                    setOpen(false);
                  }}
                  className={cn(
                    "flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-right text-sm transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-50",
                    active ? "bg-muted/60 font-medium text-ink" : "text-foreground",
                  )}
                >
                  <span className="truncate">{option.label}</span>
                  {active ? <Check className="size-4 shrink-0 text-primary" aria-hidden="true" /> : null}
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}

export { NativeSelect };
