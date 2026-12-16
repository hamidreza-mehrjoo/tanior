"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowRight, Loader2, Save } from "lucide-react";

import { ErrorBlock, LoadingBlock } from "@/components/shared/loading-block";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { JalaliDatePicker } from "@/components/ui/jalali-date-picker";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { useApiData } from "@/hooks/use-api-data";
import { ApiError, api } from "@/lib/api";
import { projectStatusVariant, toPersianDigits } from "@/lib/format";
import { projectStatusOptions } from "@/lib/site";
import type { Project, ProjectStatus, User } from "@/lib/types";

export default function AdminProjectDetailPage() {
  const params = useParams<{ id: string }>();
  const { data, loading, error, reload } = useApiData<{ data: Project }>(
    `/admin/projects/${params.id}`,
  );
  const { data: staffData } = useApiData<{ data: User[] }>("/admin/staff");
  const project = data?.data;

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<ProjectStatus>("pending");
  const [startDate, setStartDate] = useState("");
  const [deliveryDate, setDeliveryDate] = useState("");
  const [completedAt, setCompletedAt] = useState("");
  const [assignedTo, setAssignedTo] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!project) return;
    setTitle(project.title);
    setDescription(project.description ?? "");
    setStatus(project.status);
    setStartDate(project.start_date ?? "");
    setDeliveryDate(project.expected_delivery_date ?? "");
    setCompletedAt(project.completed_at ?? "");
    setAssignedTo(project.assigned_to ? String(project.assigned_to) : "");
  }, [project]);

  const save = async () => {
    setSaving(true);
    setMessage(null);
    setFormError(null);
    try {
      const response = await api.patch<{ message: string }>(`/admin/projects/${params.id}`, {
        title: title.trim(),
        description: description.trim() || null,
        status,
        start_date: startDate || null,
        expected_delivery_date: deliveryDate || null,
        completed_at: completedAt || null,
        assigned_to: assignedTo ? Number(assignedTo) : null,
      });
      setMessage(response.message ?? "پروژه به‌روزرسانی شد.");
      await reload();
    } catch (requestError) {
      setFormError(
        requestError instanceof ApiError ? requestError.message : "ذخیره تغییرات انجام نشد.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <Link
        href="/admin/projects"
        className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-ink"
      >
        <ArrowRight className="size-3.5" aria-hidden="true" />
        بازگشت به پروژه‌ها
      </Link>

      {loading ? (
        <LoadingBlock label="در حال دریافت پروژه…" />
      ) : error ? (
        <ErrorBlock message={error} onRetry={reload} />
      ) : project ? (
        <>
          <header className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-xl font-bold text-ink">{project.title}</h1>
              <p className="mt-1 text-sm text-muted-foreground">
                پروژه شماره {toPersianDigits(project.id)}
              </p>
            </div>
            <Badge variant={projectStatusVariant[project.status]}>{project.status_label}</Badge>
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

          <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
            <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
              <h2 className="text-sm font-semibold text-ink">مشخصات پروژه</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="space-y-2 sm:col-span-2">
                  <label htmlFor="edit_title" className="text-xs font-medium text-muted-foreground">
                    عنوان پروژه *
                  </label>
                  <Input id="edit_title" value={title} onChange={(event) => setTitle(event.target.value)} />
                </div>
                <div className="space-y-2">
                  <label htmlFor="edit_status" className="text-xs font-medium text-muted-foreground">
                    وضعیت
                  </label>
                  <NativeSelect
                    id="edit_status"
                    value={status}
                    onChange={(event) => setStatus(event.target.value as ProjectStatus)}
                  >
                    {projectStatusOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </NativeSelect>
                </div>
                <div className="space-y-2">
                  <label htmlFor="edit_assigned" className="text-xs font-medium text-muted-foreground">
                    کارشناس مسئول
                  </label>
                  <NativeSelect
                    id="edit_assigned"
                    value={assignedTo}
                    onChange={(event) => setAssignedTo(event.target.value)}
                  >
                    <option value="">تعیین نشده</option>
                    {(staffData?.data ?? []).map((member) => (
                      <option key={member.id} value={member.id}>
                        {member.full_name}
                      </option>
                    ))}
                  </NativeSelect>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium text-muted-foreground">تاریخ شروع</label>
                  <JalaliDatePicker value={startDate} onChange={setStartDate} />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium text-muted-foreground">
                    تاریخ تحویل مورد انتظار
                  </label>
                  <JalaliDatePicker value={deliveryDate} onChange={setDeliveryDate} />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium text-muted-foreground">تاریخ تکمیل</label>
                  <JalaliDatePicker value={completedAt} onChange={setCompletedAt} />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <label htmlFor="edit_description" className="text-xs font-medium text-muted-foreground">
                    توضیحات
                  </label>
                  <Textarea
                    id="edit_description"
                    rows={5}
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                  />
                </div>
              </div>
              <div className="mt-4 flex justify-end">
                <Button onClick={() => void save()} disabled={saving}>
                  {saving ? (
                    <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Save className="size-4" aria-hidden="true" />
                  )}
                  ذخیره تغییرات
                </Button>
              </div>
            </section>

            <div className="space-y-5">
              <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
                <h2 className="text-sm font-semibold text-ink">مشتری</h2>
                <div className="mt-3 space-y-1.5 text-sm">
                  <p className="font-medium text-ink">{project.customer?.full_name}</p>
                  <p className="text-muted-foreground" dir="ltr">
                    @{project.customer?.username}
                  </p>
                  <p className="text-muted-foreground" dir="ltr">
                    {project.customer?.mobile}
                  </p>
                </div>
                {project.customer ? (
                  <Button asChild variant="outline" size="sm" className="mt-4 w-full">
                    <Link href={`/admin/customers/${project.customer.id}`}>پروفایل مشتری</Link>
                  </Button>
                ) : null}
              </section>

              <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
                <h2 className="text-sm font-semibold text-ink">درخواست مرتبط</h2>
                {project.website_request ? (
                  <div className="mt-3 space-y-2 text-sm">
                    <p className="font-medium text-ink">
                      {project.website_request.site_title ?? project.website_request.business_name ?? "—"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {project.website_request.status_label}
                    </p>
                    <Button asChild variant="outline" size="sm" className="w-full">
                      <Link href={`/admin/requests/${project.website_request.id}`}>
                        مشاهده درخواست
                      </Link>
                    </Button>
                  </div>
                ) : (
                  <p className="mt-3 text-xs text-muted-foreground">
                    این پروژه به درخواست خاصی متصل نیست.
                  </p>
                )}
              </section>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
