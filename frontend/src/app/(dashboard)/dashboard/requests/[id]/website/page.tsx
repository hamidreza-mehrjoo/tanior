"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowRight, Globe, Loader2 } from "lucide-react";

import {
  CustomerInfoFields,
  emptyCustomerInfo,
  type CustomerInfoValue,
} from "@/components/shared/customer-info-fields";
import { Field } from "@/components/shared/field";
import { ErrorBlock, LoadingBlock } from "@/components/shared/loading-block";
import { SlugField, TAKEN_SLUG_MESSAGE, type SlugStatus } from "@/components/shared/slug-field";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useApiData } from "@/hooks/use-api-data";
import { ApiError, api } from "@/lib/api";
import type { Store, WebsiteRequest } from "@/lib/types";

export default function CustomerCreateWebsitePage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { data, loading, error, reload } = useApiData<{ data: WebsiteRequest }>(
    `/website-requests/${params.id}`,
  );

  const request = data?.data;
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugStatus, setSlugStatus] = useState<SlugStatus>("idle");
  const [domain, setDomain] = useState("");
  const [info, setInfo] = useState<CustomerInfoValue>(emptyCustomerInfo);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!request) return;
    setName((current) => current || request.business_name || "وب‌سایت من");
    setInfo({
      businessName: request.business_name ?? "",
      businessActivity: request.business_activity ?? "",
      businessAddress: request.business_address ?? "",
      description: request.description ?? "",
      contacts: (request.contacts ?? []).map((contact) => ({
        title: contact.title,
        phone_number: contact.phone_number,
      })),
    });
  }, [request]);

  const blocked =
    !name.trim() ||
    !slug ||
    slugStatus === "checking" ||
    slugStatus === "invalid" ||
    slugStatus === "taken" ||
    slugStatus === "error";

  const createWebsite = async () => {
    if (!request || blocked) return;
    setSaving(true);
    setFormError(null);
    try {
      const contacts = info.contacts.filter(
        (contact) => contact.title.trim() || contact.phone_number.trim(),
      );
      await api.post<{ data: Store }>(`/website-requests/${request.id}/store`, {
        name: name.trim(),
        slug,
        primary_domain: domain.trim() || null,
        business_name: info.businessName.trim() || null,
        business_activity: info.businessActivity.trim() || null,
        business_address: info.businessAddress.trim() || null,
        description: info.description.trim() || null,
        contacts: contacts.map((contact, index) => ({
          title: contact.title.trim(),
          phone_number: contact.phone_number.trim(),
          sort_order: index,
        })),
      });
      router.push("/dashboard/websites");
      router.refresh();
    } catch (requestError) {
      if (requestError instanceof ApiError) {
        setFormError(Object.values(requestError.errors)[0]?.[0] ?? requestError.message);
        if (requestError.errors.slug?.[0] === TAKEN_SLUG_MESSAGE) {
          setSlugStatus("taken");
        }
      } else {
        setFormError("ساخت وب‌سایت انجام نشد.");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <Link
        href={`/dashboard/requests/${params.id}`}
        className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-ink"
      >
        <ArrowRight className="size-3.5" aria-hidden="true" />
        بازگشت به درخواست
      </Link>

      <header>
        <h1 className="flex items-center gap-2 text-xl font-bold text-ink">
          <Globe className="size-5 text-primary" aria-hidden="true" />
          ساخت وب‌سایت
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          با انتخاب نشانی وب‌سایت، پروژه Next.js سایت با تنظیمات امنیتی در پوشه websites ساخته می‌شود. فایل‌های موجود بازنویسی نمی‌شوند.
        </p>
      </header>

      {loading ? (
        <LoadingBlock label="در حال دریافت درخواست…" />
      ) : error ? (
        <ErrorBlock message={error} onRetry={reload} />
      ) : !request ? null : request.type !== "website_design" ? (
        <Alert variant="destructive">
          <AlertDescription>ساخت وب‌سایت فقط برای درخواست طراحی وب‌سایت امکان‌پذیر است.</AlertDescription>
        </Alert>
      ) : (
        <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
          <section className="h-fit rounded-2xl border border-border bg-card p-5 sm:p-6">
            <h2 className="text-sm font-semibold text-ink">اطلاعات وب‌سایت</h2>
            {formError ? (
              <Alert variant="destructive" className="mt-4">
                <AlertDescription>{formError}</AlertDescription>
              </Alert>
            ) : null}

            <div className="mt-4 space-y-4">
              <Field label="نام وب‌سایت" htmlFor="website_name" required>
                <Input
                  id="website_name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="مثلاً گالری طلای افتخاری"
                />
              </Field>

              <SlugField id="website_slug" value={slug} onChange={setSlug} onStatusChange={setSlugStatus} />

              <Field label="دامنه اصلی" htmlFor="website_domain" hint="اختیاری؛ مثلاً example.ir">
                <Input
                  id="website_domain"
                  dir="ltr"
                  value={domain}
                  onChange={(event) => setDomain(event.target.value)}
                  placeholder="example.ir"
                />
              </Field>
            </div>

            <div className="mt-5 flex justify-end">
              <Button onClick={() => void createWebsite()} disabled={saving || blocked}>
                {saving ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
                ساخت وب‌سایت
              </Button>
            </div>
          </section>

          <section className="h-fit rounded-2xl border border-border bg-card p-5 sm:p-6">
            <h2 className="text-sm font-semibold text-ink">اطلاعات کسب‌وکار</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              در صورت نیاز اطلاعات ثبت‌شده در درخواست را اصلاح کنید. این اطلاعات در سایت هم استفاده می‌شود.
            </p>
            <div className="mt-4">
              <CustomerInfoFields value={info} onChange={setInfo} idPrefix="customer_info" />
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
