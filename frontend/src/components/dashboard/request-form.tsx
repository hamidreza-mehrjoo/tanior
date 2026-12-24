"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { CircleCheckBig, Loader2, Plus, Trash2 } from "lucide-react";
import { useFieldArray, useForm } from "react-hook-form";

import { Field } from "@/components/shared/field";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useSession } from "@/components/providers/session-provider";
import { ApiError, api } from "@/lib/api";
import { requestTypes } from "@/lib/site";
import { websiteRequestSchema, type WebsiteRequestValues } from "@/lib/validation";
import { cn } from "@/lib/utils";
import type { WebsiteRequest } from "@/lib/types";

export function RequestForm({ request }: { request?: WebsiteRequest }) {
  const router = useRouter();
  const { user } = useSession();
  const editing = Boolean(request);
  const [formError, setFormError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const form = useForm<WebsiteRequestValues>({
    resolver: zodResolver(websiteRequestSchema),
    defaultValues: {
      type: request?.type ?? "website_design",
      business_name: request?.business_name ?? "",
      business_activity: request?.business_activity ?? "",
      business_address: request?.business_address ?? "",
      description: request?.description ?? "",
      contacts:
        request?.contacts?.map((contact) => ({
          title: contact.title,
          phone_number: contact.phone_number,
        })) ?? [],
    },
  });

  const { watch, setValue, register, control } = form;
  const { fields: contactFields, append: appendContact, remove: removeContact } = useFieldArray({
    control,
    name: "contacts",
  });
  const {
    formState: { errors, isSubmitting },
  } = form;
  const selectedType = watch("type");
  const isWebsiteDesign = selectedType === "website_design";

  const onSubmit = async (values: WebsiteRequestValues) => {
    setFormError(null);
    const contacts = (values.contacts ?? []).filter(
      (contact) => contact.title.trim() || contact.phone_number.trim(),
    );

    try {
      if (editing && request) {
        await api.patch<{ data: WebsiteRequest }>(`/website-requests/${request.id}`, {
          business_name: values.business_name?.trim() || null,
          business_activity: isWebsiteDesign ? values.business_activity?.trim() || null : null,
          business_address: isWebsiteDesign ? values.business_address?.trim() || null : null,
          description: values.description?.trim() || null,
          contacts,
        });
        setSuccess(true);
        setTimeout(() => {
          router.push(`/dashboard/requests/${request.id}`);
        }, 700);
        return;
      }

      const payload = isWebsiteDesign
        ? {
            type: values.type,
            business_name: values.business_name,
            business_activity: values.business_activity,
            business_address: values.business_address,
            description: values.description?.trim() || null,
            contacts,
          }
        : {
            type: values.type,
            business_name: values.business_name?.trim() ? values.business_name : null,
            business_activity: null,
            business_address: null,
            description: values.description?.trim() ? values.description : null,
            contacts: [],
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
        <AlertTitle>{editing ? "درخواست ویرایش شد" : "درخواست شما ثبت شد"}</AlertTitle>
        <AlertDescription>
          {editing
            ? "تغییرات ذخیره شد. در حال انتقال به صفحه درخواست…"
            : "کارشناسان تانیور درخواست را بررسی می‌کنند. در حال انتقال به صفحه درخواست…"}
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

      {editing ? (
        <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
          <p className="text-xs text-muted-foreground">نوع درخواست</p>
          <p className="mt-1 text-sm font-medium text-ink">{request?.type_label}</p>
          <p className="mt-1 text-xs text-muted-foreground">نوع درخواست بعد از ثبت قابل تغییر نیست.</p>
        </div>
      ) : (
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
      )}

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
                {...register("business_name")}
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
                {...register("business_activity")}
              />
            </Field>
            <Field
              label="آدرس"
              htmlFor="business_address"
              required
              error={errors.business_address?.message}
            >
              <Input
                id="business_address"
                placeholder="مثلاً تهران، خیابان ولیعصر"
                aria-invalid={Boolean(errors.business_address)}
                {...register("business_address")}
              />
            </Field>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
          <Field
            label="نام کسب‌وکار (اختیاری)"
            htmlFor="business_name"
            error={errors.business_name?.message}
            hint="اگر درخواست به کسب‌وکار خاصی مربوط است، نام آن را بنویسید."
          >
            <Input
              id="business_name"
              placeholder="مثلاً کافه راز"
              aria-invalid={Boolean(errors.business_name)}
              {...register("business_name")}
            />
          </Field>
        </div>
      )}

      {isWebsiteDesign ? (
        <>
          <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold text-ink">شماره‌های تماس</h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  حداکثر ۵ شماره تماس. برای هر شماره یک عنوان بنویسید؛ مثلاً دفتر مرکزی، فروش، پشتیبانی.
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => appendContact({ title: "", phone_number: "" })}
                disabled={contactFields.length >= 5}
              >
                <Plus className="size-4" aria-hidden="true" />
                افزودن شماره تماس
              </Button>
            </div>

            {contactFields.length === 0 ? (
              <p className="mt-4 rounded-xl bg-muted px-3 py-3 text-xs text-muted-foreground">
                هنوز شماره تماسی اضافه نشده است.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {contactFields.map((field, index) => (
                  <div key={field.id} className="rounded-xl border border-border bg-background p-3">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">
                        شماره تماس {index + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeContact(index)}
                        className="inline-flex items-center gap-1 text-xs text-destructive hover:underline"
                      >
                        <Trash2 className="size-3.5" aria-hidden="true" />
                        حذف
                      </button>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <Field
                        label="عنوان"
                        htmlFor={`contacts.${index}.title`}
                        required
                        error={errors.contacts?.[index]?.title?.message}
                      >
                        <Input
                          id={`contacts.${index}.title`}
                          placeholder="مثلاً دفتر مرکزی"
                          aria-invalid={Boolean(errors.contacts?.[index]?.title)}
                          {...register(`contacts.${index}.title` as const)}
                        />
                      </Field>
                      <Field
                        label="شماره تماس"
                        htmlFor={`contacts.${index}.phone_number`}
                        required
                        error={errors.contacts?.[index]?.phone_number?.message}
                      >
                        <Input
                          id={`contacts.${index}.phone_number`}
                          dir="ltr"
                          inputMode="tel"
                          placeholder="02112345678"
                          aria-invalid={Boolean(errors.contacts?.[index]?.phone_number)}
                          {...register(`contacts.${index}.phone_number` as const)}
                        />
                      </Field>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      ) : null}

      <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
        <Field
          label={isWebsiteDesign ? "توضیحات" : "توضیح درخواست"}
          htmlFor="description"
          required
          error={errors.description?.message}
          hint={
            isWebsiteDesign
              ? "هر چیزی که فکر می‌کنید برای ساخت وب‌سایت مهم است: مخاطب، صفحات مورد نیاز، نمونه‌های مورد پسند."
              : "دقیق بنویسید چه چیزی می‌خواهید. مثلاً تغییرات مورد نظر یا نام کاربری جدید."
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
            {...register("description")}
          />
        </Field>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-muted-foreground">
          درخواست برای حساب <span className="font-medium text-ink">{user?.full_name}</span>{" "}
          {editing ? "ویرایش می‌شود." : "ثبت می‌شود."}
        </p>
        <Button type="submit" size="lg" disabled={isSubmitting}>
          {isSubmitting ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
          {editing ? "ذخیره تغییرات" : "ثبت درخواست"}
        </Button>
      </div>
    </form>
  );
}
