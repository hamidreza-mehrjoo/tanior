"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowRight, KeyRound, Loader2, Lock, NotebookPen } from "lucide-react";

import { ErrorBlock, LoadingBlock } from "@/components/shared/loading-block";
import { StatusBadge } from "@/components/shared/status-badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { useApiData } from "@/hooks/use-api-data";
import { ApiError, api } from "@/lib/api";
import { formatDate, formatDateTime } from "@/lib/format";
import { statusOptions } from "@/lib/site";
import type { AdminWebsiteRequest, RequestStatus } from "@/lib/types";

export default function AdminRequestDetailPage() {
  const params = useParams<{ id: string }>();
  const { data, loading, error, reload } = useApiData<{ data: AdminWebsiteRequest }>(
    `/admin/website-requests/${params.id}`,
  );

  const request = data?.data;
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
    if (request) setStatus(request.status);
  }, [request]);

  const updateStatus = async () => {
    if (!status) return;
    setSavingStatus(true);
    setFormError(null);
    setMessage(null);
    try {
      const response = await api.patch<{ message: string }>(
        `/admin/website-requests/${params.id}/status`,
        { status },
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
                {request.business_name ?? request.type_label}
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                درخواست شماره {request.id} — ثبت‌شده در {formatDate(request.submitted_at)}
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

          <div className="grid gap-5 lg:grid-cols-[1.3fr_1fr]">
            <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
              <h2 className="text-sm font-semibold text-ink">اطلاعات درخواست</h2>
              <dl className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <dt className="text-xs text-muted-foreground">نوع درخواست</dt>
                  <dd className="mt-1 text-sm font-medium text-ink">{request.type_label}</dd>
                </div>
                {request.business_activity ? (
                  <div>
                    <dt className="text-xs text-muted-foreground">زمینه فعالیت</dt>
                    <dd className="mt-1 text-sm text-ink">{request.business_activity}</dd>
                  </div>
                ) : null}
                {request.website_type_label ? (
                  <div>
                    <dt className="text-xs text-muted-foreground">نوع وب‌سایت</dt>
                    <dd className="mt-1 text-sm text-ink">{request.website_type_label}</dd>
                  </div>
                ) : null}
                <div>
                  <dt className="text-xs text-muted-foreground">آخرین تغییر</dt>
                  <dd className="mt-1 text-sm text-ink">{formatDateTime(request.updated_at)}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">شناسه مشتری</dt>
                  <dd className="mt-1 text-sm text-ink">#{request.customer?.id}</dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-xs text-muted-foreground">توضیحات مشتری</dt>
                  <dd className="mt-1 rounded-xl bg-muted px-3 py-3 text-sm leading-7 text-ink">
                    {request.description ?? "توضیحی ثبت نشده است."}
                  </dd>
                </div>
              </dl>

              <div className="mt-5 border-t border-border pt-5">
                <h3 className="text-sm font-semibold text-ink">تغییر وضعیت درخواست</h3>
                <div className="mt-3 flex flex-col gap-3 sm:flex-row">
                  <div className="flex-1">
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
                  </div>
                  <Button onClick={() => void updateStatus()} disabled={savingStatus || !status}>
                    {savingStatus ? (
                      <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                    ) : null}
                    ثبت وضعیت
                  </Button>
                </div>
                <p className="mt-2 text-xs text-muted-foreground">
                  تغییر وضعیت بلافاصله در پنل مشتری نمایش داده می‌شود.
                </p>
              </div>
            </section>

            <div className="space-y-5">
              {request.type === "password_change" || request.type === "username_change" ? (
                <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
                  <h2 className="flex items-center gap-2 text-sm font-semibold text-ink">
                    <KeyRound className="size-4 text-primary" aria-hidden="true" />
                    اعمال تغییر حساب
                  </h2>
                  <p className="mt-1 text-xs leading-6 text-muted-foreground">
                    تغییر مستقیم روی حساب {request.customer?.full_name} اعمال می‌شود و درخواست
                    تکمیل می‌شود.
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
                      <p className="text-xs leading-6 text-muted-foreground">
                        رمز جدید را به مشتری اطلاع دهید. رمز ذخیره‌شده قابل نمایش نیست.
                      </p>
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
                      <p className="text-xs leading-6 text-muted-foreground">
                        فقط حروف انگلیسی، عدد، نقطه و زیرخط مجاز است.
                      </p>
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
