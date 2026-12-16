"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  KeyRound,
  Loader2,
  LogIn,
  Mail,
  MapPin,
  Phone,
  Plus,
  Power,
  Trash2,
  UserRound,
  Wallet,
} from "lucide-react";

import { InvoicePanel } from "@/components/invoices/invoice-panel";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorBlock, LoadingBlock } from "@/components/shared/loading-block";
import { StatusBadge } from "@/components/shared/status-badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { JalaliDatePicker } from "@/components/ui/jalali-date-picker";
import { NativeSelect } from "@/components/ui/native-select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useApiData } from "@/hooks/use-api-data";
import { ApiError, api } from "@/lib/api";
import { formatDate, formatNumber, toLatinDigits, toPersianDigits } from "@/lib/format";
import type { AdminCustomerDetail, Invoice, InvoiceStatus } from "@/lib/types";

type InvoiceFormItem = {
  title: string;
  subject: string;
  type: string;
  start_date: string;
  end_date: string;
  amount: string;
};

const emptyInvoiceItem = (): InvoiceFormItem => ({
  title: "",
  subject: "",
  type: "",
  start_date: "",
  end_date: "",
  amount: "",
});

export default function AdminCustomerDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { data, loading, error, reload } = useApiData<AdminCustomerDetail>(
    `/admin/customers/${params.id}`,
  );

  const detail = data?.data;

  const [username, setUsername] = useState("");
  const [savingUsername, setSavingUsername] = useState(false);
  const [usernameMessage, setUsernameMessage] = useState<string | null>(null);
  const [usernameError, setUsernameError] = useState<string | null>(null);
  const [accountMessage, setAccountMessage] = useState<string | null>(null);
  const [accountError, setAccountError] = useState<string | null>(null);
  const [togglingStatus, setTogglingStatus] = useState(false);
  const [generatingPassword, setGeneratingPassword] = useState(false);
  const [generatedPassword, setGeneratedPassword] = useState<string | null>(null);
  const [entering, setEntering] = useState(false);

  const {
    data: invoicesData,
    loading: invoicesLoading,
    error: invoicesError,
    reload: reloadInvoices,
  } = useApiData<{ data: Invoice[] }>(`/admin/customers/${params.id}/invoices`);

  const [invoiceTitle, setInvoiceTitle] = useState("");
  const [invoiceStatus, setInvoiceStatus] = useState<InvoiceStatus>("unpaid");
  const [invoiceIssuedAt, setInvoiceIssuedAt] = useState(() => new Date().toISOString().slice(0, 10));
  const [invoiceDueAt, setInvoiceDueAt] = useState("");
  const [invoiceItems, setInvoiceItems] = useState<InvoiceFormItem[]>([emptyInvoiceItem()]);
  const [savingInvoice, setSavingInvoice] = useState(false);
  const [invoiceMessage, setInvoiceMessage] = useState<string | null>(null);
  const [invoiceFormError, setInvoiceFormError] = useState<string | null>(null);

  const updateInvoiceItem = (index: number, field: keyof InvoiceFormItem, value: string) => {
    setInvoiceItems((items) =>
      items.map((item, itemIndex) => (itemIndex === index ? { ...item, [field]: value } : item)),
    );
  };

  const addInvoiceItem = () => setInvoiceItems((items) => [...items, emptyInvoiceItem()]);

  const removeInvoiceItem = (index: number) => {
    setInvoiceItems((items) => (items.length > 1 ? items.filter((_, itemIndex) => itemIndex !== index) : items));
  };

  const submitInvoice = async () => {
    setInvoiceMessage(null);
    setInvoiceFormError(null);

    if (!invoiceTitle.trim()) {
      setInvoiceFormError("عنوان فاکتور را وارد کنید.");
      return;
    }
    if (invoiceItems.some((item) => !item.title.trim())) {
      setInvoiceFormError("عنوان همه اقلام را وارد کنید.");
      return;
    }
    if (invoiceItems.some((item) => item.amount.trim() === "" || !Number.isFinite(Number(item.amount)) || Number(item.amount) < 0)) {
      setInvoiceFormError("مبلغ همه اقلام را درست وارد کنید.");
      return;
    }

    setSavingInvoice(true);
    try {
      const response = await api.post<{ message: string }>(
        `/admin/customers/${params.id}/invoices`,
        {
          title: invoiceTitle.trim(),
          status: invoiceStatus,
          issued_at: invoiceIssuedAt || null,
          due_at: invoiceDueAt || null,
          items: invoiceItems.map((item) => ({
            title: item.title.trim(),
            subject: item.subject.trim() || null,
            type: item.type.trim() || null,
            start_date: item.start_date || null,
            end_date: item.end_date || null,
            amount: Math.round(Number(item.amount)),
          })),
        },
      );
      setInvoiceMessage(response.message ?? "فاکتور ثبت شد.");
      setInvoiceTitle("");
      setInvoiceStatus("unpaid");
      setInvoiceDueAt("");
      setInvoiceItems([emptyInvoiceItem()]);
      await reloadInvoices();
    } catch (requestError) {
      setInvoiceFormError(
        requestError instanceof ApiError ? requestError.message : "ثبت فاکتور انجام نشد.",
      );
    } finally {
      setSavingInvoice(false);
    }
  };

  useEffect(() => {
    if (detail) setUsername(detail.customer.username);
  }, [detail]);

  const toggleStatus = async () => {
    if (!detail) return;
    const next = !detail.customer.is_active;
    setTogglingStatus(true);
    setAccountError(null);
    setAccountMessage(null);
    try {
      const response = await api.patch<{ message: string }>(
        `/admin/customers/${params.id}/status`,
        { is_active: next },
      );
      setAccountMessage(response.message ?? (next ? "حساب مشتری فعال شد." : "حساب مشتری غیرفعال شد."));
      await reload();
    } catch (requestError) {
      setAccountError(
        requestError instanceof ApiError ? requestError.message : "تغییر وضعیت حساب انجام نشد.",
      );
    } finally {
      setTogglingStatus(false);
    }
  };

  const generatePassword = async () => {
    setGeneratingPassword(true);
    setAccountError(null);
    setAccountMessage(null);
    setGeneratedPassword(null);
    try {
      const response = await api.post<{ message: string; data: { password: string } }>(
        `/admin/customers/${params.id}/password`,
      );
      setGeneratedPassword(response.data.password);
      setAccountMessage(response.message ?? "گذرواژه جدید مشتری ساخته شد.");
    } catch (requestError) {
      setAccountError(
        requestError instanceof ApiError ? requestError.message : "ساخت گذرواژه جدید انجام نشد.",
      );
    } finally {
      setGeneratingPassword(false);
    }
  };

  const enterCustomerPanel = async () => {
    if (
      typeof window !== "undefined" &&
      !window.confirm("با ورود به پنل مشتری، از حساب مدیر خارج می‌شوید. ادامه می‌دهید؟")
    ) {
      return;
    }
    setEntering(true);
    setAccountError(null);
    try {
      await api.post(`/admin/customers/${params.id}/impersonate`);
      router.replace("/dashboard");
    } catch (requestError) {
      setAccountError(
        requestError instanceof ApiError ? requestError.message : "ورود به پنل مشتری انجام نشد.",
      );
      setEntering(false);
    }
  };

  const saveUsername = async () => {
    setSavingUsername(true);
    setUsernameError(null);
    setUsernameMessage(null);
    try {
      const response = await api.patch<{ message: string }>(
        `/admin/customers/${params.id}/username`,
        { username: username.trim() },
      );
      setUsernameMessage(response.message ?? "نام کاربری مشتری تغییر کرد.");
      await reload();
    } catch (requestError) {
      setUsernameError(
        requestError instanceof ApiError
          ? (requestError.errors.username?.[0] ?? requestError.message)
          : "تغییر نام کاربری انجام نشد.",
      );
    } finally {
      setSavingUsername(false);
    }
  };

  return (
    <div className="space-y-5">
      <Link
        href="/admin/customers"
        className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-ink"
      >
        <ArrowRight className="size-3.5" aria-hidden="true" />
        بازگشت به مشتریان
      </Link>

      {loading ? (
        <LoadingBlock label="در حال دریافت پروفایل مشتری…" />
      ) : error ? (
        <ErrorBlock message={error} onRetry={reload} />
      ) : detail ? (
        <>
          <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="grid size-12 place-items-center rounded-2xl bg-brand-soft text-primary">
                  <UserRound className="size-6" aria-hidden="true" />
                </span>
                <div>
                  <h1 className="text-xl font-bold text-ink">{detail.customer.full_name}</h1>
                  <p className="mt-0.5 text-sm text-muted-foreground" dir="ltr">
                    @{detail.customer.username}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-secondary px-2.5 py-1.5" dir="ltr">
                  <Phone className="size-3.5" aria-hidden="true" />
                  {detail.customer.mobile}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-secondary px-2.5 py-1.5" dir="ltr">
                  <Mail className="size-3.5" aria-hidden="true" />
                  {detail.customer.email ?? "بدون ایمیل"}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-secondary px-2.5 py-1.5">
                  <MapPin className="size-3.5" aria-hidden="true" />
                  عضویت: {formatDate(detail.customer.registered_at ?? detail.customer.created_at)}
                </span>
              </div>
            </div>

            <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
              {[
                { label: "کل", value: detail.stats.total },
                { label: "در انتظار", value: detail.stats.pending_review },
                { label: "در بررسی", value: detail.stats.under_review },
                { label: "بررسی شده", value: detail.stats.reviewed },
                { label: "تأیید شده", value: detail.stats.approved },
                { label: "رد شده", value: detail.stats.rejected },
                { label: "لغو شده", value: detail.stats.cancelled },
              ].map((item) => (
                <div key={item.label} className="rounded-xl border border-border bg-background p-3 text-center">
                  <dt className="text-[0.7rem] text-muted-foreground">{item.label}</dt>
                  <dd className="mt-1 text-lg font-bold text-ink">{toPersianDigits(item.value)}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-semibold text-ink">وضعیت حساب مشتری</h2>
                <StatusBadge
                  status={detail.customer.is_active ? "approved" : "rejected"}
                  label={detail.customer.is_active ? "فعال" : "غیرفعال"}
                />
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant={detail.customer.is_active ? "destructive" : "default"}
                  onClick={toggleStatus}
                  disabled={togglingStatus}
                >
                  {togglingStatus ? (
                    <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Power className="size-4" aria-hidden="true" />
                  )}
                  {detail.customer.is_active ? "غیرفعال کردن حساب" : "فعال کردن حساب"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={enterCustomerPanel}
                  disabled={entering || !detail.customer.is_active}
                >
                  {entering ? (
                    <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <LogIn className="size-4" aria-hidden="true" />
                  )}
                  ورود به پنل مشتری
                </Button>
              </div>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              مشتری غیرفعال نمی‌تواند وارد حساب خود شود. با دکمه «ورود به پنل مشتری» همین مرورگر به
              حساب این مشتری وارد می‌شود و از حساب مدیر خارج می‌شوید.
            </p>

            {accountMessage ? (
              <Alert className="mt-4">
                <AlertDescription>{accountMessage}</AlertDescription>
              </Alert>
            ) : null}
            {accountError ? (
              <Alert variant="destructive" className="mt-4">
                <AlertDescription>{accountError}</AlertDescription>
              </Alert>
            ) : null}

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-border bg-background p-4">
                <p className="text-xs text-muted-foreground">نام کاربری</p>
                <p className="mt-1 font-mono text-sm text-ink" dir="ltr">
                  {detail.customer.username}
                </p>
              </div>
              <div className="rounded-xl border border-border bg-background p-4">
                <p className="text-xs text-muted-foreground">گذرواژه</p>
                {generatedPassword ? (
                  <p className="mt-1 select-all font-mono text-sm font-semibold text-ink" dir="ltr">
                    {generatedPassword}
                  </p>
                ) : (
                  <p className="mt-1 text-sm text-muted-foreground">
                    گذرواژه قبلی قابل نمایش نیست و فقط رمزگذاری‌شده ذخیره می‌شود.
                  </p>
                )}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="mt-3"
                  onClick={generatePassword}
                  disabled={generatingPassword}
                >
                  {generatingPassword ? (
                    <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <KeyRound className="size-4" aria-hidden="true" />
                  )}
                  ساخت گذرواژه جدید
                </Button>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
            <h2 className="text-sm font-semibold text-ink">نام کاربری ورود مشتری</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              مشتری با همین نام کاربری و گذرواژه وارد می‌شود. به صورت پیش‌فرض شماره موبایل است.
            </p>

            {usernameMessage ? (
              <Alert className="mt-4">
                <AlertDescription>{usernameMessage}</AlertDescription>
              </Alert>
            ) : null}
            {usernameError ? (
              <Alert variant="destructive" className="mt-4">
                <AlertDescription>{usernameError}</AlertDescription>
              </Alert>
            ) : null}

            <div className="mt-4 flex flex-wrap items-end gap-3">
              <div className="space-y-2">
                <label htmlFor="customer_username" className="text-xs font-medium text-muted-foreground">
                  نام کاربری
                </label>
                <Input
                  id="customer_username"
                  dir="ltr"
                  autoComplete="off"
                  className="w-64"
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                />
              </div>
              <Button type="button" onClick={saveUsername} disabled={savingUsername}>
                {savingUsername ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
                ذخیره نام کاربری
              </Button>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              حروف انگلیسی، عدد، نقطه و زیرخط. حداقل ۳ کاراکتر.
            </p>
          </section>

          {invoicesLoading ? (
            <LoadingBlock label="در حال دریافت فاکتورها…" />
          ) : invoicesError ? (
            <ErrorBlock message={invoicesError} onRetry={reloadInvoices} />
          ) : (
            <InvoicePanel
              invoices={invoicesData?.data ?? []}
              title="فاکتورهای مشتری"
              admin
              onChangeStatus={async (invoice, status) => {
                await api.patch(`/admin/customers/${params.id}/invoices/${invoice.id}/status`, {
                  status,
                });
                await reloadInvoices();
              }}
              onDeleteInvoice={async (invoice) => {
                await api.delete(`/admin/customers/${params.id}/invoices/${invoice.id}`);
                await reloadInvoices();
              }}
            />
          )}

          <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-ink">
              <Wallet className="size-4 text-primary" aria-hidden="true" />
              ثبت فاکتور جدید
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              فاکتور بعد از ثبت، در پنل مشتری بخش «مالی» نمایش داده می‌شود.
            </p>

            {invoiceMessage ? (
              <Alert variant="success" className="mt-4">
                <AlertDescription>{invoiceMessage}</AlertDescription>
              </Alert>
            ) : null}
            {invoiceFormError ? (
              <Alert variant="destructive" className="mt-4">
                <AlertDescription>{invoiceFormError}</AlertDescription>
              </Alert>
            ) : null}

            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="space-y-2 lg:col-span-2">
                <label htmlFor="invoice_title" className="text-xs font-medium text-muted-foreground">
                  عنوان فاکتور *
                </label>
                <Input
                  id="invoice_title"
                  value={invoiceTitle}
                  onChange={(event) => setInvoiceTitle(event.target.value)}
                  placeholder="مثلاً: ثبت دامنه tanior.ir"
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="invoice_status" className="text-xs font-medium text-muted-foreground">
                  وضعیت *
                </label>
                <NativeSelect
                  id="invoice_status"
                  value={invoiceStatus}
                  onChange={(event) => setInvoiceStatus(event.target.value as InvoiceStatus)}
                >
                  <option value="unpaid">پرداخت نشده</option>
                  <option value="paid">پرداخت شده</option>
                  <option value="expired">منقضی شده</option>
                </NativeSelect>
              </div>
              <div className="space-y-2">
                <label htmlFor="invoice_issued_at" className="text-xs font-medium text-muted-foreground">
                  تاریخ صورتحساب
                </label>
                <JalaliDatePicker
                  id="invoice_issued_at"
                  value={invoiceIssuedAt}
                  onChange={setInvoiceIssuedAt}
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="invoice_due_at" className="text-xs font-medium text-muted-foreground">
                  تاریخ سررسید
                </label>
                <JalaliDatePicker
                  id="invoice_due_at"
                  value={invoiceDueAt}
                  onChange={setInvoiceDueAt}
                />
              </div>
            </div>

            <div className="mt-5 space-y-3">
              <h3 className="text-xs font-semibold text-ink">اقلام فاکتور</h3>
              {invoiceItems.map((item, index) => (
                <div key={index} className="rounded-xl border border-border bg-background p-3">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs font-medium text-muted-foreground">
                      قلم {toPersianDigits(index + 1)}
                    </span>
                    {invoiceItems.length > 1 ? (
                      <button
                        type="button"
                        onClick={() => removeInvoiceItem(index)}
                        className="inline-flex items-center gap-1 text-xs text-destructive hover:underline"
                      >
                        <Trash2 className="size-3.5" aria-hidden="true" />
                        حذف قلم
                      </button>
                    ) : null}
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="space-y-1.5 lg:col-span-2">
                      <label className="text-[0.7rem] text-muted-foreground">عنوان قلم *</label>
                      <Input
                        value={item.title}
                        onChange={(event) => updateInvoiceItem(index, "title", event.target.value)}
                        placeholder="ثبت دامنه tanior.ir"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[0.7rem] text-muted-foreground">مبلغ (تومان) *</label>
                      <Input
                        dir="ltr"
                        inputMode="numeric"
                        className="text-start"
                        value={item.amount ? formatNumber(item.amount) : ""}
                        onChange={(event) =>
                          updateInvoiceItem(index, "amount", toLatinDigits(event.target.value))
                        }
                        placeholder="۱۶۳,۰۰۰"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[0.7rem] text-muted-foreground">موضوع</label>
                      <Input
                        value={item.subject}
                        onChange={(event) => updateInvoiceItem(index, "subject", event.target.value)}
                        placeholder="دامنه"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[0.7rem] text-muted-foreground">نوع</label>
                      <Input
                        value={item.type}
                        onChange={(event) => updateInvoiceItem(index, "type", event.target.value)}
                        placeholder="ثبت"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[0.7rem] text-muted-foreground">تاریخ شروع</label>
                      <JalaliDatePicker
                        value={item.start_date}
                        onChange={(value) => updateInvoiceItem(index, "start_date", value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[0.7rem] text-muted-foreground">تاریخ پایان</label>
                      <JalaliDatePicker
                        value={item.end_date}
                        onChange={(value) => updateInvoiceItem(index, "end_date", value)}
                      />
                    </div>
                  </div>
                </div>
              ))}
              <Button type="button" variant="outline" size="sm" onClick={addInvoiceItem}>
                <Plus className="size-4" aria-hidden="true" />
                افزودن قلم
              </Button>
            </div>

            <div className="mt-5 flex justify-end">
              <Button type="button" onClick={() => void submitInvoice()} disabled={savingInvoice}>
                {savingInvoice ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
                ثبت فاکتور
              </Button>
            </div>
          </section>

          <section className="overflow-hidden rounded-2xl border border-border bg-card">
            <h2 className="border-b border-border px-5 py-4 text-sm font-semibold text-ink">
              درخواست‌های این مشتری
            </h2>
            {detail.requests.data.length === 0 ? (
              <div className="p-5">
                <EmptyState
                  icon={UserRound}
                  title="این مشتری درخواستی ثبت نکرده است"
                  description="پس از ثبت درخواست، فهرست آن در همین بخش نمایش داده می‌شود."
                />
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>موضوع</TableHead>
                    <TableHead>نوع درخواست</TableHead>
                    <TableHead>تاریخ ثبت</TableHead>
                    <TableHead>وضعیت</TableHead>
                    <TableHead className="text-end">جزئیات</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {detail.requests.data.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium text-ink">
                        {item.business_name ?? item.type_label}
                      </TableCell>
                      <TableCell className="text-muted-foreground">{item.type_label}</TableCell>
                      <TableCell className="text-muted-foreground">{formatDate(item.submitted_at)}</TableCell>
                      <TableCell>
                        <StatusBadge status={item.status} label={item.status_label} />
                      </TableCell>
                      <TableCell className="text-end">
                        <Button asChild variant="ghost" size="sm">
                          <Link href={`/admin/requests/${item.id}`}>بررسی</Link>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </section>
        </>
      ) : null}
    </div>
  );
}
