"use client";

import { useState } from "react";
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  FileText,
  Layers,
  ReceiptText,
  XCircle,
} from "lucide-react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { NativeSelect } from "@/components/ui/native-select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ApiError } from "@/lib/api";
import { formatShortDate, formatToman, toPersianDigits } from "@/lib/format";
import type { Invoice, InvoiceStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const statusLabels: Record<InvoiceStatus, string> = {
  unpaid: "پرداخت نشده",
  paid: "پرداخت شده",
  expired: "منقضی شده",
};

const statusBadgeVariant: Record<InvoiceStatus, "warning" | "success" | "danger"> = {
  unpaid: "warning",
  paid: "success",
  expired: "danger",
};

type TabKey = "all" | InvoiceStatus;

const tabs: {
  key: TabKey;
  label: string;
  icon: typeof Layers;
  activeClass: string;
  iconClass: string;
  countClass: string;
}[] = [
  {
    key: "unpaid",
    label: "پرداخت نشده",
    icon: Clock,
    activeClass: "border-amber-300 bg-amber-50 text-amber-700",
    iconClass: "text-amber-600",
    countClass: "bg-amber-500 text-white",
  },
  {
    key: "paid",
    label: "پرداخت شده",
    icon: CheckCircle2,
    activeClass: "border-emerald-300 bg-emerald-50 text-emerald-700",
    iconClass: "text-emerald-600",
    countClass: "bg-emerald-500 text-white",
  },
  {
    key: "expired",
    label: "منقضی شده",
    icon: XCircle,
    activeClass: "border-rose-300 bg-rose-50 text-rose-700",
    iconClass: "text-rose-600",
    countClass: "bg-rose-500 text-white",
  },
  {
    key: "all",
    label: "همه",
    icon: Layers,
    activeClass: "border-primary bg-brand-soft text-primary",
    iconClass: "text-primary",
    countClass: "bg-primary text-primary-foreground",
  },
];

export function InvoicePanel({
  invoices,
  title = "صورتحساب‌های من",
  admin = false,
  onChangeStatus,
  onDeleteInvoice,
}: {
  invoices: Invoice[];
  title?: string;
  admin?: boolean;
  onChangeStatus?: (invoice: Invoice, status: InvoiceStatus) => Promise<void>;
  onDeleteInvoice?: (invoice: Invoice) => Promise<void>;
}) {
  const [activeTab, setActiveTab] = useState<TabKey>("unpaid");
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const counts: Record<TabKey, number> = {
    all: invoices.length,
    unpaid: invoices.filter((invoice) => invoice.status === "unpaid").length,
    paid: invoices.filter((invoice) => invoice.status === "paid").length,
    expired: invoices.filter((invoice) => invoice.status === "expired").length,
  };

  const visible = invoices.filter(
    (invoice) => activeTab === "all" || invoice.status === activeTab,
  );

  const changeStatus = async (invoice: Invoice, status: InvoiceStatus) => {
    if (!onChangeStatus || status === invoice.status) return;
    setBusyId(invoice.id);
    setError(null);
    try {
      await onChangeStatus(invoice, status);
    } catch (requestError) {
      setError(
        requestError instanceof ApiError
          ? requestError.message
          : "تغییر وضعیت فاکتور انجام نشد.",
      );
    } finally {
      setBusyId(null);
    }
  };

  const removeInvoice = async (invoice: Invoice) => {
    if (!onDeleteInvoice) return;
    if (
      typeof window !== "undefined" &&
      !window.confirm("این فاکتور برای همیشه حذف شود؟")
    ) {
      return;
    }
    setBusyId(invoice.id);
    setError(null);
    try {
      await onDeleteInvoice(invoice);
    } catch (requestError) {
      setError(
        requestError instanceof ApiError ? requestError.message : "حذف فاکتور انجام نشد.",
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-card">
      <div className="flex items-center gap-2 border-b border-border px-5 py-4">
        <ReceiptText className="size-4 text-primary" aria-hidden="true" />
        <h2 className="text-sm font-semibold text-ink">{title}</h2>
      </div>

      <div className="grid grid-cols-2 gap-2 border-b border-border bg-background/60 px-4 py-4 sm:grid-cols-4">
        {tabs.map((tab) => {
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              aria-pressed={active}
              className={cn(
                "flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-xs transition-colors",
                active
                  ? cn("font-semibold", tab.activeClass)
                  : "border-border bg-card text-muted-foreground hover:bg-secondary hover:text-ink",
              )}
            >
              <span className="flex items-center gap-2">
                <tab.icon
                  className={cn("size-4", active ? tab.iconClass : "text-muted-foreground")}
                  aria-hidden="true"
                />
                {tab.label}
              </span>
              <span
                className={cn(
                  "grid size-5 place-items-center rounded-full text-[0.65rem]",
                  active ? tab.countClass : "bg-muted text-muted-foreground",
                )}
              >
                {toPersianDigits(counts[tab.key])}
              </span>
            </button>
          );
        })}
      </div>

      {error ? (
        <div className="px-5 pt-4">
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        </div>
      ) : null}

      {invoices.length === 0 ? (
        <div className="px-5 py-12 text-center">
          <FileText className="mx-auto size-8 text-muted-foreground/40" aria-hidden="true" />
          <p className="mt-3 text-sm text-muted-foreground">هنوز فاکتوری ثبت نشده است.</p>
        </div>
      ) : visible.length === 0 ? (
        <div className="px-5 py-12 text-center text-sm text-muted-foreground">
          {activeTab === "unpaid"
            ? "فاکتور پرداخت‌نشده‌ای وجود ندارد."
            : "فاکتوری با این وضعیت وجود ندارد."}
        </div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>نام</TableHead>
              <TableHead>وضعیت پرداخت</TableHead>
              <TableHead>شناسه</TableHead>
              <TableHead>هزینه</TableHead>
              <TableHead>مهلت پرداخت</TableHead>
              <TableHead>عملیات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visible.map((invoice) => {
              const expanded = expandedId === invoice.id;
              return (
                <InvoiceRows
                  key={invoice.id}
                  invoice={invoice}
                  expanded={expanded}
                  admin={admin}
                  busy={busyId === invoice.id}
                  onToggle={() => setExpandedId(expanded ? null : invoice.id)}
                  onStatusChange={(status) => void changeStatus(invoice, status)}
                  onRemove={() => void removeInvoice(invoice)}
                />
              );
            })}
          </TableBody>
        </Table>
      )}
    </section>
  );
}

function InvoiceRows({
  invoice,
  expanded,
  admin,
  busy,
  onToggle,
  onStatusChange,
  onRemove,
}: {
  invoice: Invoice;
  expanded: boolean;
  admin: boolean;
  busy: boolean;
  onToggle: () => void;
  onStatusChange: (status: InvoiceStatus) => void;
  onRemove: () => void;
}) {
  return (
    <>
      <TableRow>
        <TableCell className="font-medium text-ink">
          <button
            type="button"
            onClick={onToggle}
            aria-expanded={expanded}
            className="flex items-center gap-2 text-start"
          >
            {invoice.title}
            {expanded ? (
              <ChevronUp className="size-4 text-muted-foreground" aria-hidden="true" />
            ) : (
              <ChevronDown className="size-4 text-muted-foreground" aria-hidden="true" />
            )}
          </button>
        </TableCell>
        <TableCell>
          <Badge variant={statusBadgeVariant[invoice.status]}>{invoice.status_label}</Badge>
        </TableCell>
        <TableCell className="text-ink">{toPersianDigits(invoice.number)}</TableCell>
        <TableCell
          className={cn(
            "font-medium",
            invoice.status === "unpaid" ? "text-amber-700" : "text-ink",
          )}
        >
          {formatToman(invoice.total_amount)}
        </TableCell>
        <TableCell className="text-muted-foreground">{formatShortDate(invoice.due_at)}</TableCell>
        <TableCell className="text-muted-foreground">{invoice.action_label}</TableCell>
      </TableRow>

      {expanded ? (
        <TableRow className="bg-background/60 hover:bg-background/60">
          <TableCell colSpan={6} className="px-5 py-5">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-border bg-card px-4 py-3">
                <p className="text-xs text-muted-foreground">تاریخ صورتحساب</p>
                <p className="mt-1 text-sm font-medium text-ink">
                  {formatShortDate(invoice.issued_at)}
                </p>
              </div>
              <div className="rounded-xl border border-border bg-card px-4 py-3">
                <p className="text-xs text-muted-foreground">تاریخ سررسید</p>
                <p className="mt-1 text-sm font-medium text-ink">
                  {formatShortDate(invoice.due_at)}
                </p>
              </div>
            </div>

            <div className="mt-4 space-y-3">
              {invoice.items.map((item) => (
                <div key={item.id} className="rounded-xl border border-border bg-card">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3">
                    <p className="flex items-center gap-2 text-sm font-semibold text-ink">
                      <FileText className="size-4 text-primary" aria-hidden="true" />
                      {item.title}
                    </p>
                    <p className="text-sm font-semibold text-ink">{formatToman(item.amount)}</p>
                  </div>
                  <dl className="grid gap-x-8 gap-y-2 px-4 py-4 text-sm sm:grid-cols-2">
                    <DetailRow label="موضوع" value={item.subject} />
                    <DetailRow label="نوع" value={item.type} />
                    <DetailRow label="تاریخ شروع" value={formatShortDate(item.start_date)} />
                    <DetailRow label="تاریخ پایان" value={formatShortDate(item.end_date)} />
                  </dl>
                </div>
              ))}
            </div>

            {invoice.notes ? (
              <div className="mt-4 rounded-xl border border-border bg-card px-4 py-3">
                <p className="text-xs text-muted-foreground">یادداشت</p>
                <p className="mt-1 text-sm leading-7 text-ink">{invoice.notes}</p>
              </div>
            ) : null}

            {admin ? (
              <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-border pt-4">
                <Clock className="size-4 text-muted-foreground" aria-hidden="true" />
                <span className="text-xs text-muted-foreground">تغییر وضعیت:</span>
                <NativeSelect
                  value={invoice.status}
                  disabled={busy}
                  onChange={(event) => onStatusChange(event.target.value as InvoiceStatus)}
                  aria-label="وضعیت فاکتور"
                  className="w-auto"
                >
                  {(Object.keys(statusLabels) as InvoiceStatus[]).map((status) => (
                    <option key={status} value={status}>
                      {statusLabels[status]}
                    </option>
                  ))}
                </NativeSelect>
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  onClick={onRemove}
                  disabled={busy}
                >
                  حذف فاکتور
                </Button>
              </div>
            ) : null}
          </TableCell>
        </TableRow>
      ) : null}
    </>
  );
}

function DetailRow({ label, value }: { label: string; value?: string | null }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-border/60 py-1.5">
      <dt className="text-muted-foreground">{label}:</dt>
      <dd className="text-ink">{value ? value : "-"}</dd>
    </div>
  );
}
