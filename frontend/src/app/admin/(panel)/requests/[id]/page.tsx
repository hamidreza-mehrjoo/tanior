"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  Check,
  History,
  KeyRound,
  Loader2,
  Lock,
  NotebookPen,
  Phone,
  Plus,
  Save,
  Trash2,
  X,
} from "lucide-react";

import { ErrorBlock, LoadingBlock } from "@/components/shared/loading-block";
import { StatusBadge } from "@/components/shared/status-badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { useApiData } from "@/hooks/use-api-data";
import { ApiError, api } from "@/lib/api";
import { formatDate, formatDateTime, toPersianDigits } from "@/lib/format";
import { statusOptions, websiteTypes } from "@/lib/site";
import type { AdminWebsiteRequest, RequestStatus } from "@/lib/types";

type ContactRow = { title: string; phone_number: string };

const fieldLabels: Record<string, string> = {
  site_title: "عنوان وب‌سایت",
  business_name: "نام کسب‌وکار",
  business_activity: "زمینه فعالیت",
  business_address: "نشانی کسب‌وکار",
  website_type: "نوع وب‌سایت",
  description: "توضیحات",
  contacts: "شماره‌های تماس",
  status: "وضعیت",
  note: "یادداشت",
  summary: "خلاصه",
};

function showValue(value: unknown): string {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "object") return "تغییر کرد";
  return String(value);
}

export default function AdminRequestDetailPage() {
  const params = useParams<{ id: string }>();
  const { data, loading, error, reload } = useApiData<{ data: AdminWebsiteRequest }>(
    `/admin/website-requests/${params.id}`,
  );

  const request = data?.data;
  const [siteTitle, setSiteTitle] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [businessActivity, setBusinessActivity] = useState("");
  const [businessAddress, setBusinessAddress] = useState("");
  const [websiteType, setWebsiteType] = useState("");
  const [description, setDescription] = useState("");
  const [contacts, setContacts] = useState<ContactRow[]>([]);
  const [savingInfo, setSavingInfo] = useState(false);

  const [status, setStatus] = useState<RequestStatus | "">("");
  const [savingStatus, setSavingStatus] = useState(false);
  const [note, setNote] = useState("");
  const [savingNote, setSavingNote] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [newPasswordConfirmation, setNewPasswordConfirmation] = useState("");
  const [newUsername, setNewUsername] = useState("");
  const [applying, setApplying] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!request) return;
    setSiteTitle(request.site_title ?? "");
    setBusinessName(request.business_name ?? "");
    setBusinessActivity(request.business_activity ?? "");
    setBusinessAddress(request.business_address ?? "");
    setWebsiteType(request.website_type ?? "");
    setDescription(request.description ?? "");
    setContacts(
      (request.contacts ?? []).map((contact) => ({
        title: contact.title,
        phone_number: contact.phone_number,
      })),
    );
    setStatus(request.status);
  }, [request]);

  const updateContact = (index: number, field: keyof ContactRow, value: string) => {
    setContacts((rows) =>
      rows.map((row, rowIndex) => (rowIndex === index ? { ...row, [field]: value } : row)),
    );
  };

  const saveInfo = async () => {
    setSavingInfo(true);
    setFormError(null);
    setMessage(null);
    try {
      const response = await api.patch<{ message: string }>(
        `/admin/website-requests/${params.id}`,
        {
          site_title: siteTitle.trim() || null,
          business_name: businessName.trim() || null,
          business_activity: businessActivity.trim() || null,
          business_address: businessAddress.trim() || null,
          website_type: websiteType || null,
          description: description.trim() || null,
          contacts: contacts.map((contact, index) => ({
            title: contact.title.trim(),
            phone_number: contact.phone_number.trim(),
            sort_order: index,
          })),
        },
      );
      setMessage(response.message ?? "اطلاعات درخواست ذخیره شد.");
      await reload();
    } catch (requestError) {
      setFormError(
        requestError instanceof ApiError
          ? (Object.values(requestError.errors)[0]?.[0] ?? requestError.message)
          : "ذخیره تغییرات انجام نشد.",
      );
    } finally {
      setSavingInfo(false);
    }
  };

  const updateStatus = async (nextStatus?: RequestStatus) => {
    const target = nextStatus ?? status;
    if (!target) return;
    setSavingStatus(true);
    setFormError(null);
    setMessage(null);
    try {
      const response = await api.patch<{ message: string }>(
        `/admin/website-requests/${params.id}/status`,
        { status: target },
      );
      setMessage(response.message ?? "وضعیت به‌روزرسانی شد.");
      await reload();
    } catch (requestError) {
      setFormError(
        requestError instanceof ApiError
          ? requestError.message
          : "به‌روزرسانی وضعیت انجام نشد.",
      );
    } finally {
      setSavingStatus(false);
    }
  };

  const saveNote = async () => {
    if (!note.trim()) {
      setFormError("متن یادداشت را وارد کنید.");
      return;
    }
    setSavingNote(true);
    setFormError(null);
    setMessage(null);
    try {
      const response = await api.post<{ message: string }>(
        `/admin/website-requests/${params.id}/notes`,
        { note: note.trim() },
      );
      setNote("");
      setMessage(response.message ?? "یادداشت ثبت شد.");
      await reload();
    } catch (requestError) {
      setFormError(
        requestError instanceof ApiError ? requestError.message : "ثبت یادداشت انجام نشد.",
      );
    } finally {
      setSavingNote(false);
    }
  };

  const applyAccountChange = async () => {
    if (!request) return;

    if (request.type === "password_change") {
      if (newPassword.length < 8) {
        setFormError("رمز عبور جدید باید حداقل ۸ کاراکتر باشد.");
        return;
      }
      if (newPassword !== newPasswordConfirmation) {
        setFormError("رمز عبور جدید و تکرار آن یکسان نیستند.");
        return;
      }
    } else if (!newUsername.trim()) {
      setFormError("نام کاربری جدید را وارد کنید.");
      return;
    }

    setApplying(true);
    setFormError(null);
    setMessage(null);
    try {
      const payload =
        request.type === "password_change"
          ? { password: newPassword, password_confirmation: newPasswordConfirmation }
          : { username: newUsername.trim() };
      const response = await api.post<{ message: string }>(
        `/admin/website-requests/${params.id}/apply-change`,
        payload,
      );
      setMessage(response.message ?? "تغییر حساب اعمال شد.");
      setNewPassword("");
      setNewPasswordConfirmation("");
      setNewUsername("");
      await reload();
    } catch (requestError) {
      setFormError(
        requestError instanceof ApiError ? requestError.message : "اعمال تغییر انجام نشد.",
      );
    } finally {
      setApplying(false);
    }
  };

  return (
    <div className="space-y-5">
      <Link
        href="/admin/requests"
        className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-ink"
      >
        <ArrowRight className="size-3.5" aria-hidden="true" />
        بازگشت به درخواست‌ها
      </Link>

      {loading ? (
        <LoadingBlock label="در حال دریافت درخواست…" />
      ) : error ? (
        <ErrorBlock message={error} onRetry={reload} />
      ) : request ? (
        <>
          <header className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-xl font-bold text-ink">
                {request.site_title ?? request.business_name ?? request.type_label}
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                درخواست شماره {toPersianDigits(request.id)} — ثبت‌شده در{" "}
                {formatDate(request.submitted_at)}
              </p>
            </div>
            <StatusBadge status={request.status} label={request.status_label} />
          </header>

          {message ? (
            <Alert variant="success">
              <AlertDescription>{message}</AlertDescription>
            </Alert>
          ) : null}
          {formError ? (
            <Alert variant="destructive">
              <AlertDescription>{formError}</AlertDescription>
            </Alert>
          ) : null}

          <div className="grid gap-5 lg:grid-cols-[1.35fr_1fr]">
            <div className="space-y-5">
              <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
                <h2 className="text-sm font-semibold text-ink">اطلاعات درخواست</h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  مدیر می‌تواند اطلاعات ثبت‌شده توسط مشتری را اصلاح کند. همه تغییرات در تاریخچه ثبت
                  می‌شود.
                </p>

                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <label htmlFor="admin_site_title" className="text-xs font-medium text-muted-foreground">
                      عنوان وب‌سایت
                    </label>
                    <Input
                      id="admin_site_title"
                      value={siteTitle}
                      onChange={(event) => setSiteTitle(event.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="admin_business_name" className="text-xs font-medium text-muted-foreground">
                      نام کسب‌وکار
                    </label>
                    <Input
                      id="admin_business_name"
                      value={businessName}
                      onChange={(event) => setBusinessName(event.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="admin_business_activity" className="text-xs font-medium text-muted-foreground">
                      زمینه فعالیت
                    </label>
                    <Input
                      id="admin_business_activity"
                      value={businessActivity}
                      onChange={(event) => setBusinessActivity(event.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="admin_website_type" className="text-xs font-medium text-muted-foreground">
                      نوع وب‌سایت
                    </label>
                    <NativeSelect
                      id="admin_website_type"
                      value={websiteType}
                      onChange={(event) => setWebsiteType(event.target.value)}
                    >
                      <option value="">انتخاب نشده</option>
                      {websiteTypes.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </NativeSelect>
                  </div>
                  <div className="space-y-2 sm:col-span-2">
                    <label htmlFor="admin_business_address" className="text-xs font-medium text-muted-foreground">
                      نشانی کسب‌وکار
                    </label>
                    <Input
                      id="admin_business_address"
                      value={businessAddress}
                      onChange={(event) => setBusinessAddress(event.target.value)}
                    />
                  </div>
                  <div className="space-y-2 sm:col-span-2">
                    <label htmlFor="admin_description" className="text-xs font-medium text-muted-foreground">
                      توضیحات مشتری
                    </label>
                    <Textarea
                      id="admin_description"
                      rows={4}
                      value={description}
                      onChange={(event) => setDescription(event.target.value)}
                    />
                  </div>
                </div>

                <div className="mt-5 border-t border-border pt-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="flex items-center gap-2 text-sm font-semibold text-ink">
                      <Phone className="size-4 text-primary" aria-hidden="true" />
                      شماره‌های تماس
                    </h3>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setContacts((rows) => [...rows, { title: "", phone_number: "" }])}
                      disabled={contacts.length >= 5}
                    >
                      <Plus className="size-4" aria-hidden="true" />
                      افزودن شماره تماس
                    </Button>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    حداکثر {toPersianDigits(5)} شماره تماس برای هر درخواست.
                  </p>

                  {contacts.length === 0 ? (
                    <p className="mt-3 rounded-xl bg-muted px-3 py-3 text-xs text-muted-foreground">
                      شماره تماسی ثبت نشده است.
                    </p>
                  ) : (
                    <div className="mt-3 space-y-3">
                      {contacts.map((contact, index) => (
                        <div key={index} className="rounded-xl border border-border bg-background p-3">
                          <div className="mb-2 flex items-center justify-between">
                            <span className="text-xs text-muted-foreground">
                              شماره تماس {toPersianDigits(index + 1)}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setContacts((rows) => rows.filter((_, rowIndex) => rowIndex !== index))
                              }
                              className="inline-flex items-center gap-1 text-xs text-destructive hover:underline"
                            >
                              <Trash2 className="size-3.5" aria-hidden="true" />
                              حذف
                            </button>
                          </div>
                          <div className="grid gap-3 sm:grid-cols-2">
                            <Input
                              value={contact.title}
                              onChange={(event) => updateContact(index, "title", event.target.value)}
                              placeholder="عنوان (مثلاً دفتر مرکزی)"
                              aria-label={`عنوان شماره تماس ${index + 1}`}
                            />
                            <Input
                              value={contact.phone_number}
                              onChange={(event) =>
                                updateContact(index, "phone_number", event.target.value)
                              }
                              placeholder="02112345678"
                              dir="ltr"
                              aria-label={`شماره تماس ${index + 1}`}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-5 flex justify-end">
                  <Button onClick={() => void saveInfo()} disabled={savingInfo}>
                    {savingInfo ? (
                      <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <Save className="size-4" aria-hidden="true" />
                    )}
                    ذخیره اطلاعات
                  </Button>
                </div>
              </section>

              <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
                <h2 className="flex items-center gap-2 text-sm font-semibold text-ink">
                  <History className="size-4 text-primary" aria-hidden="true" />
                  تاریخچه تغییرات
                </h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  اطلاعات اصلی ثبت‌شده توسط مشتری از اصلاحات بعدی مدیر قابل تشخیص است.
                </p>
                {request.revisions && request.revisions.length > 0 ? (
                  <ol className="mt-4 space-y-3">
                    {request.revisions.map((revision) => (
                      <li key={revision.id} className="rounded-xl border border-border bg-background p-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-sm font-medium text-ink">{revision.action_label}</p>
                          <p className="text-[0.7rem] text-muted-foreground">
                            {formatDateTime(revision.created_at)}
                          </p>
                        </div>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {revision.actor?.full_name ?? "سیستم"}
                          {revision.actor ? ` — ${toPersianDigits(revision.actor.id)}` : ""}
                        </p>
                        {revision.changes ? (
                          <ul className="mt-2 space-y-1 text-xs leading-6 text-ink">
                            {Object.entries(revision.changes).map(([key, value]) => (
                              <li key={key}>
                                <span className="text-muted-foreground">
                                  {fieldLabels[key] ?? key}:
                                </span>{" "}
                                {showValue((value as { from?: unknown })?.from)} ←{" "}
                                {showValue((value as { to?: unknown })?.to)}
                              </li>
                            ))}
                          </ul>
                        ) : null}
                      </li>
                    ))}
                  </ol>
                ) : (
                  <p className="mt-4 rounded-xl bg-muted px-3 py-3 text-xs text-muted-foreground">
                    هنوز تاریخچه‌ای ثبت نشده است.
                  </p>
                )}
              </section>
            </div>

            <div className="space-y-5">
              <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
                <h2 className="text-sm font-semibold text-ink">وضعیت درخواست</h2>
                <div className="mt-3 space-y-3">
                  <NativeSelect
                    value={status}
                    onChange={(event) => setStatus(event.target.value as RequestStatus)}
                    aria-label="وضعیت جدید درخواست"
                  >
                    {statusOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </NativeSelect>
                  <Button
                    className="w-full"
                    onClick={() => void updateStatus()}
                    disabled={savingStatus || !status}
                  >
                    {savingStatus ? (
                      <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                    ) : null}
                    ثبت وضعیت
                  </Button>
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => void updateStatus("approved")}
                      disabled={savingStatus || request.status === "approved"}
                    >
                      <Check className="size-4" aria-hidden="true" />
                      تأیید درخواست
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => void updateStatus("rejected")}
                      disabled={savingStatus || request.status === "rejected"}
                    >
                      <X className="size-4" aria-hidden="true" />
                      رد درخواست
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    تغییر وضعیت بلافاصله در پنل مشتری نمایش داده می‌شود. تأیید درخواست به‌طور خودکار
                    پروژه یا وب‌سایت نمی‌سازد.
                  </p>
                  {request.reviewer ? (
                    <p className="text-xs text-muted-foreground">
                      بررسی‌کننده: {request.reviewer.full_name}
                      {request.reviewed_at ? ` — ${formatDateTime(request.reviewed_at)}` : ""}
                    </p>
                  ) : null}
                </div>
              </section>

              {request.type === "password_change" || request.type === "username_change" ? (
                <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
                  <h2 className="flex items-center gap-2 text-sm font-semibold text-ink">
                    <KeyRound className="size-4 text-primary" aria-hidden="true" />
                    اعمال تغییر حساب
                  </h2>
                  <p className="mt-1 text-xs leading-6 text-muted-foreground">
                    تغییر مستقیم روی حساب {request.customer?.full_name} اعمال می‌شود و درخواست
                    تأیید می‌شود.
                  </p>

                  {request.type === "password_change" ? (
                    <div className="mt-4 space-y-3">
                      <Input
                        type="password"
                        value={newPassword}
                        onChange={(event) => setNewPassword(event.target.value)}
                        placeholder="رمز عبور جدید"
                        autoComplete="new-password"
                        dir="ltr"
                        aria-label="رمز عبور جدید"
                      />
                      <Input
                        type="password"
                        value={newPasswordConfirmation}
                        onChange={(event) => setNewPasswordConfirmation(event.target.value)}
                        placeholder="تکرار رمز عبور جدید"
                        autoComplete="new-password"
                        dir="ltr"
                        aria-label="تکرار رمز عبور جدید"
                      />
                      <Button
                        size="sm"
                        className="w-full"
                        onClick={() => void applyAccountChange()}
                        disabled={applying}
                      >
                        {applying ? (
                          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                        ) : (
                          <KeyRound className="size-4" aria-hidden="true" />
                        )}
                        ثبت رمز جدید
                      </Button>
                    </div>
                  ) : (
                    <div className="mt-4 space-y-3">
                      <p className="text-xs text-muted-foreground" dir="ltr">
                        نام کاربری فعلی: @{request.customer?.username}
                      </p>
                      <Input
                        value={newUsername}
                        onChange={(event) => setNewUsername(event.target.value)}
                        placeholder="نام کاربری جدید"
                        autoComplete="off"
                        dir="ltr"
                        aria-label="نام کاربری جدید"
                      />
                      <Button
                        size="sm"
                        className="w-full"
                        onClick={() => void applyAccountChange()}
                        disabled={applying}
                      >
                        {applying ? (
                          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                        ) : (
                          <KeyRound className="size-4" aria-hidden="true" />
                        )}
                        ثبت نام کاربری جدید
                      </Button>
                    </div>
                  )}
                </section>
              ) : null}

              <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
                <h2 className="text-sm font-semibold text-ink">مشتری</h2>
                <div className="mt-3 space-y-1.5 text-sm">
                  <p className="font-medium text-ink">{request.customer?.full_name}</p>
                  <p className="text-muted-foreground" dir="ltr">
                    @{request.customer?.username}
                  </p>
                  <p className="text-muted-foreground" dir="ltr">
                    {request.customer?.mobile}
                  </p>
                  <p className="text-muted-foreground" dir="ltr">
                    {request.customer?.email ?? "بدون ایمیل"}
                  </p>
                </div>
                <Button asChild variant="outline" size="sm" className="mt-4 w-full">
                  <Link href={`/admin/customers/${request.customer?.id}`}>پروفایل مشتری</Link>
                </Button>
              </section>

              <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
                <h2 className="flex items-center gap-2 text-sm font-semibold text-ink">
                  <Lock className="size-4 text-amber-500" aria-hidden="true" />
                  یادداشت‌های داخلی
                </h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  این یادداشت‌ها فقط برای مدیران تانیور قابل مشاهده است و در پنل مشتری نمایش
                  داده نمی‌شود.
                </p>

                {request.admin_notes ? (
                  <pre className="mt-4 max-h-56 overflow-auto rounded-xl bg-muted px-3 py-3 text-xs leading-6 whitespace-pre-wrap text-ink">
                    {request.admin_notes}
                  </pre>
                ) : (
                  <p className="mt-4 rounded-xl bg-muted px-3 py-3 text-xs text-muted-foreground">
                    هنوز یادداشتی ثبت نشده است.
                  </p>
                )}

                <div className="mt-4 space-y-3">
                  <Textarea
                    value={note}
                    onChange={(event) => setNote(event.target.value)}
                    rows={3}
                    placeholder="مثلاً: تماس تلفنی انجام شد و مشتری منتظر پیش‌فاکتور است."
                    aria-label="متن یادداشت داخلی"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full"
                    onClick={() => void saveNote()}
                    disabled={savingNote}
                  >
                    {savingNote ? (
                      <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <NotebookPen className="size-4" aria-hidden="true" />
                    )}
                    ثبت یادداشت
                  </Button>
                </div>
              </section>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
