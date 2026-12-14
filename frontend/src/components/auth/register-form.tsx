"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";

import { Field } from "@/components/shared/field";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ApiError, api } from "@/lib/api";
import { registerSchema, type RegisterValues } from "@/lib/validation";
import type { User } from "@/lib/types";

export function RegisterForm() {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);

  const form = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      first_name: "",
      last_name: "",
      username: "",
      mobile: "",
      email: "",
      password: "",
      password_confirmation: "",
    },
  });

  const { errors, isSubmitting } = form.formState;

  const onSubmit = async (values: RegisterValues) => {
    setFormError(null);
    try {
      await api.post<{ data: User }>("/auth/register", {
        ...values,
        email: values.email?.trim() ? values.email : null,
      });
      router.replace("/dashboard");
    } catch (error) {
      if (error instanceof ApiError) {
        const fields = Object.keys(error.errors);
        fields.forEach((field) => {
          if (field in values) {
            form.setError(field as keyof RegisterValues, {
              message: error.errors[field][0],
            });
          }
        });
        setFormError(fields.length ? null : error.message);
      } else {
        setFormError("ارتباط با سرور برقرار نشد. اتصال خود را بررسی کنید.");
      }
    }
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {formError ? (
        <Alert variant="destructive">
          <AlertDescription>{formError}</AlertDescription>
        </Alert>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="نام" htmlFor="first_name" required error={errors.first_name?.message}>
          <Input
            id="first_name"
            autoComplete="given-name"
            aria-invalid={Boolean(errors.first_name)}
            {...form.register("first_name")}
          />
        </Field>
        <Field
          label="نام خانوادگی"
          htmlFor="last_name"
          required
          error={errors.last_name?.message}
        >
          <Input
            id="last_name"
            autoComplete="family-name"
            aria-invalid={Boolean(errors.last_name)}
            {...form.register("last_name")}
          />
        </Field>
      </div>

      <Field
        label="نام کاربری"
        htmlFor="username"
        required
        error={errors.username?.message}
        hint="با نام کاربری و گذرواژه وارد می‌شوید. حروف انگلیسی، عدد، نقطه و زیرخط."
      >
        <Input
          id="username"
          dir="ltr"
          autoComplete="username"
          aria-invalid={Boolean(errors.username)}
          {...form.register("username")}
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="شماره موبایل"
          htmlFor="mobile"
          required
          error={errors.mobile?.message}
          hint="مثال: ۰۹۱۲۱۲۳۴۵۶۷"
        >
          <Input
            id="mobile"
            dir="ltr"
            inputMode="numeric"
            autoComplete="tel"
            placeholder="09121234567"
            aria-invalid={Boolean(errors.mobile)}
            {...form.register("mobile")}
          />
        </Field>
        <Field label="ایمیل" htmlFor="email" error={errors.email?.message}>
          <Input
            id="email"
            dir="ltr"
            type="email"
            autoComplete="email"
            aria-invalid={Boolean(errors.email)}
            {...form.register("email")}
          />
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="گذرواژه"
          htmlFor="password"
          required
          error={errors.password?.message}
          hint="حداقل ۸ کاراکتر"
        >
          <Input
            id="password"
            dir="ltr"
            type="password"
            autoComplete="new-password"
            aria-invalid={Boolean(errors.password)}
            {...form.register("password")}
          />
        </Field>
        <Field
          label="تکرار گذرواژه"
          htmlFor="password_confirmation"
          required
          error={errors.password_confirmation?.message}
        >
          <Input
            id="password_confirmation"
            dir="ltr"
            type="password"
            autoComplete="new-password"
            aria-invalid={Boolean(errors.password_confirmation)}
            {...form.register("password_confirmation")}
          />
        </Field>
      </div>

      <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
        ساخت حساب مشتری
      </Button>

      <p className="text-center text-xs text-muted-foreground">
        حساب دارید؟{" "}
        <Link href="/login" className="font-medium text-primary hover:underline">
          وارد شوید
        </Link>
      </p>
    </form>
  );
}
