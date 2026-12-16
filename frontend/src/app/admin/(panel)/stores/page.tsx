"use client";

import Link from "next/link";
import { useState } from "react";
import { Globe, Loader2, Plus, Search } from "lucide-react";

import { EmptyState } from "@/components/shared/empty-state";
import { ErrorBlock, LoadingBlock } from "@/components/shared/loading-block";
import { Pagination } from "@/components/shared/pagination";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useApiData, useDebouncedValue } from "@/hooks/use-api-data";
import { ApiError, api } from "@/lib/api";
import { storeStatusVariant } from "@/lib/format";
import { storeStatusOptions } from "@/lib/site";
import type { Customer, Paginated, Project, Store, StoreStatus } from "@/lib/types";

export default function AdminStoresPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const debouncedSearch = useDebouncedValue(search);

  const query = new URLSearchParams({ page: String(page) });
  if (debouncedSearch.trim()) query.set("search", debouncedSearch.trim());
  if (status) query.set("status", status);

  const { data, loading, error, reload } = useApiData<Paginated<Store>>(
    `/admin/stores?${query.toString()}`,
  );
  const { data: customersData } = useApiData<Paginated<Customer>>("/admin/customers?per_page=50");
  const { data: projectsData } = useApiData<Paginated<Project>>("/admin/projects?per_page=50");

  const [customerId, setCustomerId] = useState("");
  const [projectId, setProjectId] = useState("");
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [storeStatus, setStoreStatus] = useState<StoreStatus>("active");
  const [primaryDomain, setPrimaryDomain] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const customerProjects = (projectsData?.data ?? []).filter(
    (project) => !customerId || String(project.user_id) === customerId,
  );

  const createStore = async () => {
    setFormError(null);
    setMessage(null);
    if (!customerId) {
      setFormError("مشتری وب‌سایت را انتخاب کنید.");
      return;
    }
    if (!name.trim() || !slug.trim()) {
      setFormError("نام و نشانه (slug) وب‌سایت را وارد کنید.");
      return;
    }
    setSaving(true);
    try {
      const response = await api.post<{ message: string }>("/admin/stores", {
        customer_id: Number(customerId),
        project_id: projectId ? Number(projectId) : null,
        name: name.trim(),
        slug: slug.trim(),
        status: storeStatus,
        primary_domain: primaryDomain.trim() || null,
      });
      setMessage(response.message ?? "وب‌سایت ساخته شد.");
      setName("");
      setSlug("");
      setStoreStatus("active");
      setPrimaryDomain("");
      setProjectId("");
      setShowForm(false);
      await reload();
    } catch (requestError) {
      setFormError(
        requestError instanceof ApiError
          ? (Object.values(requestError.errors)[0]?.[0] ?? requestError.message)
          : "ساخت وب‌سایت انجام نشد.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-ink">وب‌سایت‌ها</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            وب‌سایت‌های واقعی مشتریان. هر مشتری می‌تواند چند وب‌سایت داشته باشد.
          </p>
        </div>
        <Button onClick={() => setShowForm((value) => !value)}>
          <Plus className="size-4" aria-hidden="true" />
          {showForm ? "بستن فرم" : "وب‌سایت جدید"}
        </Button>
      </header>

      {message ? (
        <Alert variant="success">
          <AlertDescription>{message}</AlertDescription>
        </Alert>
      ) : null}

      {showForm ? (
        <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
          <h2 className="text-sm font-semibold text-ink">ساخت وب‌سایت جدید</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            ساخت وب‌سایت هیچ ماژولی را به‌طور خودکار اختصاص نمی‌دهد.
          </p>
          {formError ? (
            <Alert variant="destructive" className="mt-4">
              <AlertDescription>{formError}</AlertDescription>
            </Alert>
          ) : null}
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="space-y-2">
              <label htmlFor="store_customer" className="text-xs font-medium text-muted-foreground">
                مشتری *
              </label>
              <NativeSelect
                id="store_customer"
                value={customerId}
                onChange={(event) => {
                  setCustomerId(event.target.value);
                  setProjectId("");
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
              <label htmlFor="store_project" className="text-xs font-medium text-muted-foreground">
                پروژه مرتبط (اختیاری)
              </label>
              <NativeSelect
                id="store_project"
                value={projectId}
                onChange={(event) => setProjectId(event.target.value)}
              >
                <option value="">بدون پروژه</option>
                {customerProjects.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.title}
                  </option>
                ))}
              </NativeSelect>
            </div>
            <div className="space-y-2">
              <label htmlFor="store_status" className="text-xs font-medium text-muted-foreground">
                وضعیت
              </label>
              <NativeSelect
                id="store_status"
                value={storeStatus}
                onChange={(event) => setStoreStatus(event.target.value as StoreStatus)}
              >
                {storeStatusOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </NativeSelect>
            </div>
            <div className="space-y-2">
              <label htmlFor="store_name" className="text-xs font-medium text-muted-foreground">
                نام وب‌سایت *
              </label>
              <Input
                id="store_name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="مثلاً سایت کافه راز"
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="store_slug" className="text-xs font-medium text-muted-foreground">
                نشانه (slug) *
              </label>
              <Input
                id="store_slug"
                dir="ltr"
                value={slug}
                onChange={(event) => setSlug(event.target.value)}
                placeholder="cafe-raz"
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="store_domain" className="text-xs font-medium text-muted-foreground">
                دامنه اصلی (اختیاری)
              </label>
              <Input
                id="store_domain"
                dir="ltr"
                value={primaryDomain}
                onChange={(event) => setPrimaryDomain(event.target.value)}
                placeholder="cafe-raz.ir"
              />
            </div>
          </div>
          <div className="mt-4 flex justify-end">
            <Button onClick={() => void createStore()} disabled={saving}>
              {saving ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
              ساخت وب‌سایت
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
            placeholder="جست‌وجوی نام، نشانه، دامنه یا مشتری"
            className="pr-9"
            aria-label="جست‌وجوی وب‌سایت‌ها"
          />
        </div>
        <div className="w-full sm:w-52">
          <NativeSelect
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(1);
            }}
            aria-label="فیلتر وضعیت وب‌سایت"
          >
            <option value="">همه وضعیت‌ها</option>
            {storeStatusOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </NativeSelect>
        </div>
      </div>

      {loading ? (
        <LoadingBlock label="در حال دریافت وب‌سایت‌ها…" />
      ) : error ? (
        <ErrorBlock message={error} onRetry={reload} />
      ) : !data || data.data.length === 0 ? (
        <EmptyState
          icon={Globe}
          title="وب‌سایتی پیدا نشد"
          description="با دکمه «وب‌سایت جدید» اولین وب‌سایت را بسازید."
        />
      ) : (
        <>
          <div className="overflow-hidden rounded-2xl border border-border bg-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>نام وب‌سایت</TableHead>
                  <TableHead>مشتری</TableHead>
                  <TableHead>پروژه</TableHead>
                  <TableHead>دامنه اصلی</TableHead>
                  <TableHead>وضعیت</TableHead>
                  <TableHead className="text-end">جزئیات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.data.map((store) => (
                  <TableRow key={store.id}>
                    <TableCell>
                      <p className="font-medium text-ink">{store.name}</p>
                      <p className="text-xs text-muted-foreground" dir="ltr">
                        {store.slug}
                      </p>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {store.customer?.full_name ?? "—"}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {store.project?.title ?? "—"}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      <span dir="ltr">{store.primary_domain ?? "—"}</span>
                    </TableCell>
                    <TableCell>
                      <Badge variant={storeStatusVariant[store.status]}>{store.status_label}</Badge>
                    </TableCell>
                    <TableCell className="text-end">
                      <Button asChild variant="ghost" size="sm">
                        <Link href={`/admin/stores/${store.id}`}>مدیریت</Link>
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
