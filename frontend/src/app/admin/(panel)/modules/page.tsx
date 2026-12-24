"use client";

import { Boxes } from "lucide-react";

import { EmptyState } from "@/components/shared/empty-state";
import { ErrorBlock, LoadingBlock } from "@/components/shared/loading-block";
import { Badge } from "@/components/ui/badge";
import { useApiData } from "@/hooks/use-api-data";
import { toPersianDigits } from "@/lib/format";
import type { PlatformModuleStatus } from "@/lib/types";

export default function AdminModulesPage() {
  const { data, loading, error, reload } = useApiData<{ data: PlatformModuleStatus[] }>(
    "/admin/modules",
  );
  const modules = data?.data ?? [];

  return (
    <div className="space-y-5">
      <header>
        <h1 className="flex items-center gap-2 text-xl font-bold text-ink">
          <Boxes className="size-5 text-primary" aria-hidden="true" />
          ماژول‌ها
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          فهرست ماژول‌های طراحی‌شده در پلتفرم تانیور. ماژول‌های جدید از پوشه
          <span className="mx-1 font-mono text-xs" dir="ltr">
            app/Modules
          </span>
          شناسایی می‌شوند.
        </p>
      </header>

      {loading ? (
        <LoadingBlock label="در حال دریافت ماژول‌ها…" />
      ) : error ? (
        <ErrorBlock message={error} onRetry={reload} />
      ) : modules.length === 0 ? (
        <EmptyState
          icon={Boxes}
          title="ماژولی پیدا نشد"
          description="هنوز ماژولی در پوشه app/Modules ثبت نشده است."
        />
      ) : (
        <div className="space-y-3">
          {modules.map((module) => (
            <section
              key={module.slug}
              className="rounded-2xl border border-border bg-card p-5 sm:p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-sm font-semibold text-ink">
                      {module.name_fa ?? module.name}
                    </h2>
                    <span className="text-xs text-muted-foreground" dir="ltr">
                      {module.name} · v{module.version ?? "—"}
                    </span>
                    {module.installed ? (
                      <Badge variant="soft">نصب‌شده در هسته</Badge>
                    ) : (
                      <Badge variant="warning">در هسته نصب نشده</Badge>
                    )}
                    {module.installed && !module.core_active ? (
                      <Badge variant="danger">غیرفعال در هسته</Badge>
                    ) : null}
                  </div>
                  <p className="max-w-2xl text-xs leading-6 text-muted-foreground">
                    {module.description ?? "—"}
                  </p>
                  <p className="text-[0.7rem] text-muted-foreground" dir="ltr">
                    {module.slug}
                  </p>
                </div>
                <div className="text-end text-xs text-muted-foreground">
                  <p>
                    نسخه: {toPersianDigits(module.version ?? "—")}
                  </p>
                  <p>
                    وضعیت migrations:{" "}
                    {module.migration_status === "migrated" ? "اجراشده" : "اجرا نشده"}
                  </p>
                </div>
              </div>
              {module.permissions.length > 0 ? (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {module.permissions.map((permission) => (
                    <span
                      key={permission}
                      className="rounded-lg bg-muted px-2 py-1 text-[0.7rem] text-muted-foreground"
                      dir="ltr"
                    >
                      {permission}
                    </span>
                  ))}
                </div>
              ) : null}
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
