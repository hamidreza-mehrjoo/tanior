"use client";

import Link from "next/link";
import { useState } from "react";
import { FolderKanban } from "lucide-react";

import { EmptyState } from "@/components/shared/empty-state";
import { ErrorBlock, LoadingBlock } from "@/components/shared/loading-block";
import { Pagination } from "@/components/shared/pagination";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useApiData } from "@/hooks/use-api-data";
import { formatShortDate, projectStatusVariant } from "@/lib/format";
import type { Paginated, Project } from "@/lib/types";

export default function CustomerProjectsPage() {
  const [page, setPage] = useState(1);
  const { data, loading, error, reload } = useApiData<Paginated<Project>>(
    `/projects?page=${page}`,
  );
  const projects = data?.data ?? [];

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-xl font-bold text-ink">پروژه‌های من</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          پروژه‌های ساخت وب‌سایت شما و وضعیت پیشرفت هر کدام.
        </p>
      </header>

      {loading ? (
        <LoadingBlock label="در حال دریافت پروژه‌ها…" />
      ) : error ? (
        <ErrorBlock message={error} onRetry={reload} />
      ) : projects.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="هنوز پروژه‌ای ندارید"
          description="بعد از تأیید درخواست، مدیران تانیور پروژه ساخت وب‌سایت شما را ایجاد می‌کنند."
          action={
            <Button asChild>
              <Link href="/dashboard/requests/new">ثبت درخواست جدید</Link>
            </Button>
          }
        />
      ) : (
        <>
          <div className="overflow-hidden rounded-2xl border border-border bg-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>عنوان پروژه</TableHead>
                  <TableHead>درخواست مرتبط</TableHead>
                  <TableHead>تاریخ شروع</TableHead>
                  <TableHead>تاریخ تحویل</TableHead>
                  <TableHead>وضعیت</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {projects.map((project) => (
                  <TableRow key={project.id}>
                    <TableCell className="font-medium text-ink">{project.title}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {project.website_request?.site_title ??
                        project.website_request?.business_name ??
                        "—"}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatShortDate(project.start_date)}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatShortDate(project.expected_delivery_date)}
                    </TableCell>
                    <TableCell>
                      <Badge variant={projectStatusVariant[project.status]}>
                        {project.status_label}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          {data ? <Pagination meta={data.meta} onPageChange={setPage} /> : null}
        </>
      )}
    </div>
  );
}
