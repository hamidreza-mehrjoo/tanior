"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";

import { useSession } from "@/components/providers/session-provider";
import { Field } from "@/components/shared/field";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ApiError, api } from "@/lib/api";
import {
  passwordSchema,
  profileSchema,
  type PasswordValues,
  type ProfileValues,
} from "@/lib/validation";
import type { User } from "@/lib/types";

export function ProfileForm() {
  const { user, setUser } = useSession();
  const [message, setMessage] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const form = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    values: {
      first_name: user?.first_name ?? "",
      last_name: user?.last_name ?? "",
      mobile: user?.mobile ?? "",
      email: user?.email ?? "",
    },
  });

  const { errors, isSubmitting } = form.formState;

  const onSubmit = async (values: ProfileValues) => {
    setMessage(null);
    setFormError(null);
    try {
      const response = await api.put<{ data: User; message: string }>("/profile", {
        ...values,
        email: values.email?.trim() ? values.email : null,
      });
      setUser(response.data);
      setMessage(response.message ?? "اطلاعات شما به‌روزرسانی شد.");
    } catch (error) {
      if (error instanceof ApiError) {
        Object.keys(error.errors).forEach((key) => {
          if (key in values) {
            form.setError(key as keyof ProfileValues, { message: error.errors[key][0] });
          }
        });
        setFormError(Object.keys(error.errors).length ? null : error.message);
      } else {
        setFormError("ارتباط با سرور برقرار نشد.");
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
      {message ? (
        <Alert variant="success">
          <AlertDescription>{message}</AlertDescription>
        </Alert>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="نام" htmlFor="profile_first_name" required error={errors.first_name?.message}>
          <Input
            id="profile_first_name"
            aria-invalid={Boolean(errors.first_name)}
            {...form.register("first_name")}
          />
        </Field>
        <Field
          label="نام خانوادگی"
          htmlFor="profile_last_name"
          required
          error={errors.last_name?.message}
        >
          <Input
            id="profile_last_name"
            aria-invalid={Boolean(errors.last_name)}
            {...form.register("last_name")}
          />
        </Field>
        <Field label="شماره موبایل" htmlFor="profile_mobile" required error={errors.mobile?.message}>
          <Input
            id="profile_mobile"
            dir="ltr"
            inputMode="numeric"
            aria-invalid={Boolean(errors.mobile)}
            {...form.register("mobile")}
          />
        </Field>
        <Field label="ایمیل" htmlFor="profile_email" error={errors.email?.message}>
          <Input
            id="profile_email"
            dir="ltr"
            type="email"
            aria-invalid={Boolean(errors.email)}
            {...form.register("email")}
          />
        </Field>
      </div>

      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-muted-foreground">
          نام کاربری حساب: <span dir="ltr">@{user?.username}</span>
        </p>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
          ذخیره تغییرات
        </Button>
      </div>
    </form>
  );
}

export function PasswordForm() {
  const [message, setMessage] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const form = useForm<PasswordValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { current_password: "", password: "", password_confirmation: "" },
  });

  const { errors, isSubmitting } = form.formState;

  const onSubmit = async (values: PasswordValues) => {
    setMessage(null);
    setFormError(null);
    try {
      const response = await api.put<{ message: string }>("/profile/password", values);
      setMessage(response.message ?? "گذرواژه تغییر کرد.");
      form.reset();
    } catch (error) {
      if (error instanceof ApiError) {
        Object.keys(error.errors).forEach((key) => {
          if (key in values) {
            form.setError(key as keyof PasswordValues, { message: error.errors[key][0] });
          }
        });
        setFormError(Object.keys(error.errors).length ? null : error.message);
      } else {
        setFormError("ارتباط با سرور برقرار نشد.");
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
      {message ? (
        <Alert variant="success">
          <AlertDescription>{message}</AlertDescription>
        </Alert>
      ) : null}

      <Field
        label="گذرواژه فعلی"
        htmlFor="current_password"
        required
        error={errors.current_password?.message}
      >
        <Input
          id="current_password"
          dir="ltr"
          type="password"
          autoComplete="current-password"
          aria-invalid={Boolean(errors.current_password)}
          {...form.register("current_password")}
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="گذرواژه جدید"
          htmlFor="new_password"
          required
          error={errors.password?.message}
          hint="حداقل ۸ کاراکتر"
        >
          <Input
            id="new_password"
            dir="ltr"
            type="password"
            autoComplete="new-password"
            aria-invalid={Boolean(errors.password)}
            {...form.register("password")}
          />
        </Field>
        <Field
          label="تکرار گذرواژه جدید"
          htmlFor="new_password_confirmation"
          required
          error={errors.password_confirmation?.message}
        >
          <Input
            id="new_password_confirmation"
            dir="ltr"
            type="password"
            autoComplete="new-password"
            aria-invalid={Boolean(errors.password_confirmation)}
            {...form.register("password_confirmation")}
          />
        </Field>
      </div>

      <div className="flex justify-end">
        <Button type="submit" variant="outline" disabled={isSubmitting}>
          {isSubmitting ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
          تغییر گذرواژه
        </Button>
      </div>
    </form>
  );
}
