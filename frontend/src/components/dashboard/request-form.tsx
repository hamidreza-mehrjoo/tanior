"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { CircleCheckBig, Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";

import { Field } from "@/components/shared/field";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useSession } from "@/components/providers/session-provider";
import { ApiError, api } from "@/lib/api";
import { requestTypes, websiteTypes } from "@/lib/site";
import { websiteRequestSchema, type WebsiteRequestValues } from "@/lib/validation";
import { cn } from "@/lib/utils";
import type { WebsiteRequest } from "@/lib/types";

export function RequestForm() {
  const router = useRouter();
  const { user } = useSession();
  const [formError, setFormError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const form = useForm<WebsiteRequestValues>({
    resolver: zodResolver(websiteRequestSchema),
    defaultValues: {
      type: "website_design",
      business_name: "",
      business_activity: "",
      website_type: "corporate",
      description: "",
    },
  });

  const { watch, setValue } = form;
  const {
    formState: { errors, isSubmitting },
  } = form;
  const selectedType = watch("type");
  const selectedWebsiteType = watch("website_type");
  const isWebsiteDesign = selectedType === "website_design";

  const onSubmit = async (values: WebsiteRequestValues) => {
    setFormError(null);
    try {
      const payload = isWebsiteDesign
        ? {
            type: values.type,
            business_name: values.business_name,
            business_activity: values.business_activity,
            website_type: values.website_type,
            description: values.description?.trim() ? values.description : null,
          }
        : {
            type: values.type,
            business_name: values.business_name?.trim() ? values.business_name : null,
            business_activity: null,
            website_type: null,
            description: values.description?.trim() ? values.description : null,
          };

      const response = await api.post<{ data: WebsiteRequest }>("/website-requests", payload);
      setSuccess(true);
      setTimeout(() => {
        router.push(`/dashboard/requests/${response.data.id}`);
      }, 900);
    } catch (error) {
      if (error instanceof ApiError) {
        Object.keys(error.errors).forEach((key) => {
          if (key in values) {
            form.setError(key as keyof WebsiteRequestValues, {
              message: error.errors[key][0],
            });
          }
        });
        setFormError(error.errors && Object.keys(error.errors).length > 0 ? null : error.message);
      } else {
        setFormError("ارتباط با سرور برقرار نشد. اتصال خود را بررسی کنید.");
      }
    }
  };

  if (success) {
    return (
      <Alert variant="success">
        <CircleCheckBig aria-hidden="true" />
        <AlertTitle>درخواست شما ثبت شد</AlertTitle>
        <AlertDescription>
          کارشناسان تانیور درخواست را بررسی می‌کنند. در حال انتقال به صفحه درخواست…
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6" noValidate>
      {formError ? (
        <Alert variant="destructive">
          <AlertDescription>{formError}</AlertDescription>
        </Alert>
      ) : null}

      <fieldset className="rounded-2xl border border-border bg-card p-5 sm:p-6">
        <legend className="px-1 text-sm font-semibold text-ink">نوع درخواست</legend>
        <p className="mt-1 text-xs text-muted-foreground">
          درخواست خود را از یکی از گزینه‌های زیر انتخاب کنید.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {requestTypes.map((type) => (
            <label
              key={type.value}
              className={cn(
                "flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors",
                selectedType === type.value
                  ? "border-primary bg-brand-soft"
                  : "border-border bg-white hover:border-primary/40",
              )}
            >
              <input
                type="radio"
                value={type.value}
                checked={selectedType === type.value}
                onChange={() => setValue("type", type.value, { shouldValidate: true })}
                className="mt-1 size-4 accent-[color:var(--primary)]"
                name="type"
              />
              <span>
                <span className="block text-sm font-medium text-ink">{type.label}</span>
                <span className="mt-1 block text-xs leading-6 text-muted-foreground">
                  {type.description}
                </span>
              </span>
            </label>
          ))}
        </div>
        {errors.type?.message ? (
          <p className="mt-2 text-xs text-destructive" role="alert">
            {errors.type.message}
          </p>
        ) : null}
      </fieldset>

      {isWebsiteDesign ? (
        <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
          <h2 className="text-sm font-semibold text-ink">اطلاعات کسب‌وکار</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field
              label="نام کسب‌وکار"
              htmlFor="business_name"
              required
              error={errors.business_name?.message}
            >
              <Input
                id="business_name"
                placeholder="مثلاً کافه راز"
                aria-invalid={Boolean(errors.business_name)}
                {...form.register("business_name")}
              />
            </Field>
            <Field
              label="زمینه فعالیت"
              htmlFor="business_activity"
              required
              error={errors.business_activity?.message}
              hint="مثلاً فروش پوشاک، مشاور املاک، خدمات ساختمانی"
            >
              <Input
                id="business_activity"
                placeholder="مثلاً کافه و رستوران"
                aria-invalid={Boolean(errors.business_activity)}
                {...form.register("business_activity")}
              />
            </Field>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
          <Field
            label="نام وب‌سایت یا کسب‌وکار (اختیاری)"
            htmlFor="business_name"
            error={errors.business_name?.message}
            hint="اگر درخواست به وب‌سایت خاصی مربوط است، نام آن را بنویسید."
          >
            <Input
              id="business_name"
              placeholder="مثلاً سایت کافه راز"
              aria-invalid={Boolean(errors.business_name)}
              {...form.register("business_name")}
            />
          </Field>
        </div>
      )}

      {isWebsiteDesign ? (
        <fieldset className="rounded-2xl border border-border bg-card p-5 sm:p-6">
          <legend className="px-1 text-sm font-semibold text-ink">نوع وب‌سایت</legend>
          <p className="mt-1 text-xs text-muted-foreground">
            نزدیک‌ترین گزینه را انتخاب کنید. انتخاب فناوری و جزئیات فنی با تیم تانیور است.
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {websiteTypes.map((type) => (
              <label
                key={type.value}
                className={cn(
                  "flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors",
                  selectedWebsiteType === type.value
                    ? "border-primary bg-brand-soft"
                    : "border-border bg-white hover:border-primary/40",
                )}
              >
                <input
                  type="radio"
                  value={type.value}
                  checked={selectedWebsiteType === type.value}
                  onChange={() => setValue("website_type", type.value, { shouldValidate: true })}
                  className="mt-1 size-4 accent-[color:var(--primary)]"
                  name="website_type"
                />
                <span>
                  <span className="block text-sm font-medium text-ink">{type.label}</span>
                  <span className="mt-1 block text-xs leading-6 text-muted-foreground">
                    {type.description}
                  </span>
                </span>
              </label>
            ))}
          </div>
          {errors.website_type?.message ? (
            <p className="mt-2 text-xs text-destructive" role="alert">
              {errors.website_type.message}
            </p>
          ) : null}
        </fieldset>
      ) : null}

      <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
        <Field
          label={isWebsiteDesign ? "توضیحات" : "توضیح درخواست"}
          htmlFor="description"
          required={!isWebsiteDesign}
          error={errors.description?.message}
          hint={
            isWebsiteDesign
              ? "هر چیزی که فکر می‌کنید برای ساخت وب‌سایت مهم است: مخاطب، صفحات مورد نیاز، نمونه‌های مورد پسند."
              : "دقیق بنویسید چه چیزی می‌خواهید. مثلاً تغییر شماره تماس، رمز جدید یا نام کاربری جدید."
          }
        >
          <Textarea
            id="description"
            rows={5}
            placeholder={
              isWebsiteDesign
                ? "مثلاً یک وب‌سایت شرکتی با معرفی خدمات، نمونه‌کارها و فرم تماس می‌خواهم."
                : "مثلاً می‌خواهم شماره تماس و آدرس در صفحه تماس تغییر کند."
            }
            aria-invalid={Boolean(errors.description)}
            {...form.register("description")}
          />
        </Field>
        {selectedType === "password_change" ? (
          <p className="mt-3 text-xs text-muted-foreground">
            رمز جدید را در توضیحات ننویسید. کارشناسان برای هماهنگی با شما تماس می‌گیرند.
          </p>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-muted-foreground">
          درخواست برای حساب <span className="font-medium text-ink">{user?.full_name}</span> ثبت
          می‌شود.
        </p>
        <Button type="submit" size="lg" disabled={isSubmitting}>
          {isSubmitting ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
          ثبت درخواست
        </Button>
      </div>
    </form>
  );
}
