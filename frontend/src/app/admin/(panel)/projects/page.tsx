"use client";

import Link from "next/link";
import { useState } from "react";
import { FolderKanban, Loader2, Plus, Search } from "lucide-react";

import { EmptyState } from "@/components/shared/empty-state";
import { ErrorBlock, LoadingBlock } from "@/components/shared/loading-block";
import { Pagination } from "@/components/shared/pagination";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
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
import { Textarea } from "@/components/ui/textarea";
import { useApiData, useDebouncedValue } from "@/hooks/use-api-data";
import { ApiError, api } from "@/lib/api";
import { formatShortDate, projectStatusVariant, toPersianDigits } from "@/lib/format";
import { projectStatusOptions } from "@/lib/site";
import type { AdminWebsiteRequest, Customer, Paginated, Project, ProjectStatus, User } from "@/lib/types";

export default function AdminProjectsPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const debouncedSearch = useDebouncedValue(search);

  const query = new URLSearchParams({ page: String(page) });
  if (debouncedSearch.trim()) query.set("search", debouncedSearch.trim());
  if (status) query.set("status", status);

  const { data, loading, error, reload } = useApiData<Paginated<Project>>(
    `/admin/projects?${query.toString()}`,
  );
  const { data: customersData } = useApiData<Paginated<Customer>>("/admin/customers?per_page=50");
  const { data: requestsData } = useApiData<Paginated<AdminWebsiteRequest>>(
    "/admin/website-requests?status=approved&per_page=50",
  );
  const { data: staffData } = useApiData<{ data: User[] }>("/admin/staff");

  const [customerId, setCustomerId] = useState("");
  const [requestId, setRequestId] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [projectStatus, setProjectStatus] = useState<ProjectStatus>("pending");
  const [startDate, setStartDate] = useState("");
  const [deliveryDate, setDeliveryDate] = useState("");
  const [assignedTo, setAssignedTo] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const customerRequests = (requestsData?.data ?? []).filter(
    (item) => !customerId || String(item.customer?.id) === customerId,
  );

  const createProject = async () => {
    setFormError(null);
    setMessage(null);
    if (!customerId) {
      setFormError("مشتری پروژه را انتخاب کنید.");
      return;
    }
    if (!title.trim()) {
      setFormError("عنوان پروژه را وارد کنید.");
      return;
    }
    setSaving(true);
    try {
      const response = await api.post<{ message: string }>("/admin/projects", {
        user_id: Number(customerId),
        website_request_id: requestId ? Number(requestId) : null,
        title: title.trim(),
        description: description.trim() || null,
        status: projectStatus,
        start_date: startDate || null,
        expected_delivery_date: deliveryDate || null,
        assigned_to: assignedTo ? Number(assignedTo) : null,
      });
      setMessage(response.message ?? "پروژه ساخته شد.");
      setTitle("");
      setDescription("");
      setRequestId("");
      setProjectStatus("pending");
      setStartDate("");
      setDeliveryDate("");
      setAssignedTo("");
      setShowForm(false);
      await reload();
    } catch (requestError) {
      setFormError(
        requestError instanceof ApiError ? requestError.message : "ساخت پروژه انجام نشد.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-ink">پروژه‌ها</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            پروژه‌های ساخت وب‌سایت. پروژه فقط با اقدام مدیر ساخته می‌شود و از درخواست جدا است.
          </p>
        </div>
        <Button onClick={() => setShowForm((value) => !value)}>
          <Plus className="size-4" aria-hidden="true" />
          {showForm ? "بستن فرم" : "پروژه جدید"}
        </Button>
      </header>

      {message ? (
        <Alert variant="success">
          <AlertDescription>{message}</AlertDescription>
        </Alert>
      ) : null}

      {showForm ? (
        <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
          <h2 className="text-sm font-semibold text-ink">ساخت پروژه جدید</h2>
          {formError ? (
            <Alert variant="destructive" className="mt-4">
              <AlertDescription>{formError}</AlertDescription>
            </Alert>
          ) : null}
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="space-y-2">
              <label htmlFor="project_customer" className="text-xs font-medium text-muted-foreground">
                مشتری *
              </label>
              <NativeSelect
                id="project_customer"
                value={customerId}
                onChange={(event) => {
                  setCustomerId(event.target.value);
                  setRequestId("");
                }}
              >
                <option value="">انتخاب مشتری</option>
                {(customersData?.data ?? []).map((customer) => (
                  <option key={customer.id} value={customer.id}>
                    {customer.full_name} — {customer.username}
                  </option>
                ))}
              </NativeSelect>
            </div>
            <div className="space-y-2">
              <label htmlFor="project_request" className="text-xs font-medium text-muted-foreground">
                درخواست تأییدشده (اختیاری)
              </label>
              <NativeSelect
                id="project_request"
                value={requestId}
                onChange={(event) => setRequestId(event.target.value)}
              >
                <option value="">بدون درخواست مرتبط</option>
                {customerRequests.map((item) => (
                  <option key={item.id} value={item.id}>
                    #{item.id} — {item.site_title ?? item.business_name ?? item.type_label}
                  </option>
                ))}
              </NativeSelect>
            </div>
            <div className="space-y-2">
              <label htmlFor="project_status" className="text-xs font-medium text-muted-foreground">
                وضعیت
              </label>
              <NativeSelect
                id="project_status"
                value={projectStatus}
                onChange={(event) => setProjectStatus(event.target.value as ProjectStatus)}
              >
                {projectStatusOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </NativeSelect>
            </div>
            <div className="space-y-2 lg:col-span-2">
              <label htmlFor="project_title" className="text-xs font-medium text-muted-foreground">
                عنوان پروژه *
              </label>
              <Input
                id="project_title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="مثلاً طراحی وب‌سایت کافه راز"
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="project_assigned" className="text-xs font-medium text-muted-foreground">
                کارشناس مسئول
              </label>
              <NativeSelect
                id="project_assigned"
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
              <label htmlFor="project_start" className="text-xs font-medium text-muted-foreground">
                تاریخ شروع
              </label>
              <JalaliDatePicker id="project_start" value={startDate} onChange={setStartDate} />
            </div>
            <div className="space-y-2">
              <label htmlFor="project_delivery" className="text-xs font-medium text-muted-foreground">
                تاریخ تحویل مورد انتظار
              </label>
              <JalaliDatePicker
                id="project_delivery"
                value={deliveryDate}
                onChange={setDeliveryDate}
              />
            </div>
            <div className="space-y-2 sm:col-span-2 lg:col-span-3">
              <label htmlFor="project_description" className="text-xs font-medium text-muted-foreground">
                توضیحات
              </label>
              <Textarea
                id="project_description"
                rows={3}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
              />
            </div>
          </div>
          <div className="mt-4 flex justify-end">
            <Button onClick={() => void createProject()} disabled={saving}>
              {saving ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
              ساخت پروژه
            </Button>
          </div>
        </section>
      ) : null}

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="جست‌وجوی عنوان پروژه یا مشتری"
            className="pr-9"
            aria-label="جست‌وجوی پروژه‌ها"
          />
        </div>
        <div className="w-full sm:w-52">
          <NativeSelect
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(1);
            }}
            aria-label="فیلتر وضعیت پروژه"
          >
            <option value="">همه وضعیت‌ها</option>
            {projectStatusOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </NativeSelect>
        </div>
      </div>

      {loading ? (
        <LoadingBlock label="در حال دریافت پروژه‌ها…" />
      ) : error ? (
        <ErrorBlock message={error} onRetry={reload} />
      ) : !data || data.data.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="پروژه‌ای پیدا نشد"
          description="با دکمه «پروژه جدید» اولین پروژه را بسازید."
        />
      ) : (
        <>
          <div className="overflow-hidden rounded-2xl border border-border bg-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>عنوان پروژه</TableHead>
                  <TableHead>مشتری</TableHead>
                  <TableHead>درخواست مرتبط</TableHead>
                  <TableHead>تحویل مورد انتظار</TableHead>
                  <TableHead>وضعیت</TableHead>
                  <TableHead className="text-end">جزئیات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.data.map((project) => (
                  <TableRow key={project.id}>
                    <TableCell className="font-medium text-ink">{project.title}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {project.customer?.full_name ?? "—"}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {project.website_request
                        ? `#${toPersianDigits(project.website_request.id)} — ${
                            project.website_request.site_title ??
                            project.website_request.business_name ??
                            "—"
                          }`
                        : "—"}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatShortDate(project.expected_delivery_date)}
                    </TableCell>
                    <TableCell>
                      <Badge variant={projectStatusVariant[project.status]}>
                        {project.status_label}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-end">
                      <Button asChild variant="ghost" size="sm">
                        <Link href={`/admin/projects/${project.id}`}>مدیریت</Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <Pagination meta={data.meta} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
