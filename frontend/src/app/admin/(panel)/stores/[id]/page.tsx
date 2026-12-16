"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowRight, Boxes, Globe, Loader2, Power, Save } from "lucide-react";

import { ErrorBlock, LoadingBlock } from "@/components/shared/loading-block";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { useApiData } from "@/hooks/use-api-data";
import { ApiError, api } from "@/lib/api";
import { storeStatusVariant, toPersianDigits } from "@/lib/format";
import { storeStatusOptions } from "@/lib/site";
import type { Paginated, PlatformModuleStatus, Project, Store, StoreStatus } from "@/lib/types";

export default function AdminStoreDetailPage() {
  const params = useParams<{ id: string }>();
  const { data, loading, error, reload } = useApiData<{ data: Store }>(
    `/admin/stores/${params.id}`,
  );
  const { data: projectsData } = useApiData<Paginated<Project>>("/admin/projects?per_page=50");
  const {
    data: modulesData,
    loading: modulesLoading,
    error: modulesError,
    reload: reloadModules,
  } = useApiData<{ data: PlatformModuleStatus[] }>(`/admin/stores/${params.id}/modules`);
  const store = data?.data;
  const [moduleBusy, setModuleBusy] = useState<string | null>(null);
  const [moduleMessage, setModuleMessage] = useState<string | null>(null);
  const [moduleError, setModuleError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [status, setStatus] = useState<StoreStatus>("active");
  const [primaryDomain, setPrimaryDomain] = useState("");
  const [projectId, setProjectId] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!store) return;
    setName(store.name);
    setSlug(store.slug);
    setStatus(store.status);
    setPrimaryDomain(store.primary_domain ?? "");
    setProjectId(store.project_id ? String(store.project_id) : "");
  }, [store]);

  const customerProjects = (projectsData?.data ?? []).filter(
    (project) => !store || project.user_id === store.customer_id,
  );

  const runModuleAction = async (
    slug: string,
    action: "assign" | "activate" | "deactivate" | "detach",
  ) => {
    if (
      action === "detach" &&
      !window.confirm(
        "تخصیص ماژول برداشته شود؟ داده‌های ماژول (محصولات، دسته‌بندی‌ها و تنظیمات) حذف نمی‌شوند.",
      )
    ) {
      return;
    }

    setModuleBusy(`${slug}:${action}`);
    setModuleMessage(null);
    setModuleError(null);
    try {
      let response: { message: string };
      if (action === "assign") {
        response = await api.post<{ message: string }>(`/admin/stores/${params.id}/modules`, {
          module: slug,
        });
      } else if (action === "detach") {
        response = await api.delete<{ message: string }>(
          `/admin/stores/${params.id}/modules/${slug}`,
        );
      } else {
        response = await api.patch<{ message: string }>(
          `/admin/stores/${params.id}/modules/${slug}`,
          { is_active: action === "activate" },
        );
      }
      setModuleMessage(response.message ?? "وضعیت ماژول به‌روزرسانی شد.");
      await Promise.all([reload(), reloadModules()]);
    } catch (requestError) {
      setModuleError(
        requestError instanceof ApiError
          ? (Object.values(requestError.errors)[0]?.[0] ?? requestError.message)
          : "تغییر وضعیت ماژول انجام نشد.",
      );
    } finally {
      setModuleBusy(null);
    }
  };

  const save = async (nextStatus?: StoreStatus) => {
    setSaving(true);
    setMessage(null);
    setFormError(null);
    try {
      const response = await api.patch<{ message: string }>(`/admin/stores/${params.id}`, {
        name: name.trim(),
        slug: slug.trim(),
        status: nextStatus ?? status,
        primary_domain: primaryDomain.trim() || null,
        project_id: projectId ? Number(projectId) : null,
      });
      setMessage(response.message ?? "وب‌سایت به‌روزرسانی شد.");
      await reload();
    } catch (requestError) {
      setFormError(
        requestError instanceof ApiError
          ? (Object.values(requestError.errors)[0]?.[0] ?? requestError.message)
          : "ذخیره تغییرات انجام نشد.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <Link
        href="/admin/stores"
        className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-ink"
      >
        <ArrowRight className="size-3.5" aria-hidden="true" />
        بازگشت به وب‌سایت‌ها
      </Link>

      {loading ? (
        <LoadingBlock label="در حال دریافت وب‌سایت…" />
      ) : error ? (
        <ErrorBlock message={error} onRetry={reload} />
      ) : store ? (
        <>
          <header className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-xl font-bold text-ink">{store.name}</h1>
              <p className="mt-1 text-sm text-muted-foreground">
                وب‌سایت شماره {toPersianDigits(store.id)}
              </p>
            </div>
            <Badge variant={storeStatusVariant[store.status]}>{store.status_label}</Badge>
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
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-sm font-semibold text-ink">مشخصات وب‌سایت</h2>
                <Button
                  variant={store.status === "active" ? "destructive" : "default"}
                  size="sm"
                  onClick={() => void save(store.status === "active" ? "inactive" : "active")}
                  disabled={saving}
                >
                  <Power className="size-4" aria-hidden="true" />
                  {store.status === "active" ? "غیرفعال کردن" : "فعال کردن"}
                </Button>
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <label htmlFor="store_edit_name" className="text-xs font-medium text-muted-foreground">
                    نام وب‌سایت *
                  </label>
                  <Input id="store_edit_name" value={name} onChange={(event) => setName(event.target.value)} />
                </div>
                <div className="space-y-2">
                  <label htmlFor="store_edit_slug" className="text-xs font-medium text-muted-foreground">
                    نشانه (slug) *
                  </label>
                  <Input
                    id="store_edit_slug"
                    dir="ltr"
                    value={slug}
                    onChange={(event) => setSlug(event.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="store_edit_status" className="text-xs font-medium text-muted-foreground">
                    وضعیت
                  </label>
                  <NativeSelect
                    id="store_edit_status"
                    value={status}
                    onChange={(event) => setStatus(event.target.value as StoreStatus)}
                  >
                    {storeStatusOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </NativeSelect>
                </div>
                <div className="space-y-2">
                  <label htmlFor="store_edit_domain" className="text-xs font-medium text-muted-foreground">
                    دامنه اصلی
                  </label>
                  <Input
                    id="store_edit_domain"
                    dir="ltr"
                    value={primaryDomain}
                    onChange={(event) => setPrimaryDomain(event.target.value)}
                    placeholder="cafe-raz.ir"
                  />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <label htmlFor="store_edit_project" className="text-xs font-medium text-muted-foreground">
                    پروژه مرتبط
                  </label>
                  <NativeSelect
                    id="store_edit_project"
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
                  <p className="font-medium text-ink">{store.customer?.full_name}</p>
                  <p className="text-muted-foreground" dir="ltr">
                    @{store.customer?.username}
                  </p>
                  <p className="text-muted-foreground" dir="ltr">
                    {store.customer?.mobile}
                  </p>
                </div>
                {store.customer ? (
                  <Button asChild variant="outline" size="sm" className="mt-4 w-full">
                    <Link href={`/admin/customers/${store.customer.id}`}>پروفایل مشتری</Link>
                  </Button>
                ) : null}
              </section>

              <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
                <h2 className="flex items-center gap-2 text-sm font-semibold text-ink">
                  <Globe className="size-4 text-primary" aria-hidden="true" />
                  دامنه‌های ثبت‌شده
                </h2>
                {store.domains && store.domains.length > 0 ? (
                  <ul className="mt-3 divide-y divide-border rounded-xl border border-border text-sm">
                    {store.domains.map((domain) => (
                      <li key={domain.id} className="flex items-center justify-between gap-3 px-3 py-2.5">
                        <span className="text-ink" dir="ltr">
                          {domain.domain}
                        </span>
                        <Badge variant={domain.is_primary ? "soft" : "outline"}>
                          {domain.is_primary ? "اصلی" : "فرعی"}
                        </Badge>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-3 rounded-xl bg-muted px-3 py-3 text-xs text-muted-foreground">
                    هنوز دامنه‌ای ثبت نشده است.
                  </p>
                )}
              </section>

              <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
                <h2 className="text-sm font-semibold text-ink">ماژول‌های اختصاص‌یافته</h2>
                {store.modules && store.modules.length > 0 ? (
                  <ul className="mt-3 divide-y divide-border rounded-xl border border-border text-sm">
                    {store.modules.map((module) => (
                      <li key={module.id} className="flex items-center justify-between gap-3 px-3 py-2.5">
                        <span className="text-ink">{module.name}</span>
                        <Badge variant={module.is_active ? "success" : "secondary"}>
                          {module.is_active ? "فعال" : "غیرفعال"}
                        </Badge>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-3 rounded-xl bg-muted px-3 py-3 text-xs leading-6 text-muted-foreground">
                    هنوز ماژولی به این وب‌سایت اختصاص داده نشده است. ماژول‌ها فقط بعد از ساخت
                    وب‌سایت و آماده‌سازی آن اختصاص داده می‌شوند.
                  </p>
                )}
              </section>
            </div>
          </div>

          <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="flex items-center gap-2 text-sm font-semibold text-ink">
                  <Boxes className="size-4 text-primary" aria-hidden="true" />
                  ماژول‌های وب‌سایت
                </h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  ماژول‌ها فقط به وب‌سایت واقعی مشتری اختصاص داده می‌شوند. غیرفعال‌سازی یا حذف تخصیص، داده‌های ماژول را پاک نمی‌کند.
                </p>
              </div>
            </div>

            {moduleMessage ? (
              <Alert variant="success" className="mt-4">
                <AlertDescription>{moduleMessage}</AlertDescription>
              </Alert>
            ) : null}
            {moduleError ? (
              <Alert variant="destructive" className="mt-4">
                <AlertDescription>{moduleError}</AlertDescription>
              </Alert>
            ) : null}

            {modulesLoading ? (
              <div className="mt-4">
                <LoadingBlock label="در حال دریافت ماژول‌ها…" />
              </div>
            ) : modulesError ? (
              <div className="mt-4">
                <ErrorBlock message={modulesError} onRetry={reloadModules} />
              </div>
            ) : (modulesData?.data ?? []).length === 0 ? (
              <p className="mt-4 rounded-xl bg-muted px-3 py-3 text-xs text-muted-foreground">
                ماژولی در هسته تانیور ثبت نشده است.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {(modulesData?.data ?? []).map((module) => {
                  const busy = moduleBusy?.startsWith(`${module.slug}:`) === true;
                  const activeAction = moduleBusy === `${module.slug}:activate`;
                  const inactiveAction = moduleBusy === `${module.slug}:deactivate`;
                  return (
                    <div
                      key={module.slug}
                      className="rounded-xl border border-border p-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-sm font-semibold text-ink">
                              {module.name_fa ?? module.name}
                            </p>
                            <span className="text-xs text-muted-foreground" dir="ltr">
                              {module.name} · v{module.version ?? "—"}
                            </span>
                            {module.installed ? (
                              <Badge variant={module.installed ? "soft" : "outline"}>
                                نصب‌شده در هسته
                              </Badge>
                            ) : (
                              <Badge variant="warning">در هسته نصب نشده</Badge>
                            )}
                            {module.is_assigned ? (
                              <Badge variant={module.is_active ? "success" : "secondary"}>
                                {module.is_active ? "فعال برای این وب‌سایت" : "غیرفعال برای این وب‌سایت"}
                              </Badge>
                            ) : (
                              <Badge variant="outline">تخصیص داده نشده</Badge>
                            )}
                            {module.installed && !module.core_active ? (
                              <Badge variant="danger">غیرفعال در هسته</Badge>
                            ) : null}
                          </div>
                          <p className="max-w-2xl text-xs leading-6 text-muted-foreground">
                            {module.description ?? "—"}
                          </p>
                          <p className="text-[0.7rem] text-muted-foreground">
                            نسخه: {toPersianDigits(module.version ?? "—")} · وضعیت migrations:{" "}
                            {module.migration_status === "migrated" ? "اجراشده" : "اجرا نشده"}
                            {module.assigned_at
                              ? ` · تاریخ تخصیص: ${toPersianDigits(module.assigned_at.slice(0, 10))}`
                              : ""}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          {!module.installed ? (
                            <span className="rounded-lg bg-muted px-3 py-2 text-xs text-muted-foreground">
                              ابتدا modules:install {module.slug} را اجرا کنید
                            </span>
                          ) : !module.is_assigned ? (
                            <Button
                              size="sm"
                              onClick={() => void runModuleAction(module.slug, "assign")}
                              disabled={busy || !module.core_active}
                            >
                              {moduleBusy === `${module.slug}:assign` ? (
                                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                              ) : null}
                              اختصاص و فعال‌سازی
                            </Button>
                          ) : module.is_active ? (
                            <>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => void runModuleAction(module.slug, "deactivate")}
                                disabled={busy}
                              >
                                {inactiveAction ? (
                                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                                ) : (
                                  <Power className="size-4" aria-hidden="true" />
                                )}
                                غیرفعال‌سازی
                              </Button>
                              <Button
                                variant="destructive"
                                size="sm"
                                onClick={() => void runModuleAction(module.slug, "detach")}
                                disabled={busy}
                              >
                                حذف تخصیص
                              </Button>
                            </>
                          ) : (
                            <>
                              <Button
                                size="sm"
                                onClick={() => void runModuleAction(module.slug, "activate")}
                                disabled={busy || !module.core_active}
                              >
                                {activeAction ? (
                                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                                ) : (
                                  <Power className="size-4" aria-hidden="true" />
                                )}
                                فعال‌سازی مجدد
                              </Button>
                              <Button
                                variant="destructive"
                                size="sm"
                                onClick={() => void runModuleAction(module.slug, "detach")}
                                disabled={busy}
                              >
                                حذف تخصیص
                              </Button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </>
      ) : null}
    </div>
  );
}
