"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";

import { Field } from "@/components/shared/field";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ApiError, api } from "@/lib/api";
import { loginSchema, type LoginValues } from "@/lib/validation";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [formError, setFormError] = useState<string | null>(null);

  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: "", password: "" },
  });

  const { errors, isSubmitting } = form.formState;

  const onSubmit = async (values: LoginValues) => {
    setFormError(null);
    try {
      await api.post("/auth/login", values);
      const next = searchParams.get("next");
      router.replace(next && next.startsWith("/") ? next : "/dashboard");
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.errors.username) {
          form.setError("username", { message: error.errors.username[0] });
        } else if (error.errors.password) {
          form.setError("password", { message: error.errors.password[0] });
        } else {
          setFormError(error.message);
        }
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

      <Field label="نام کاربری" htmlFor="username" required error={errors.username?.message}>
        <Input
          id="username"
          dir="ltr"
          autoComplete="username"
          aria-invalid={Boolean(errors.username)}
          {...form.register("username")}
        />
      </Field>

      <Field label="گذرواژه" htmlFor="password" required error={errors.password?.message}>
        <Input
          id="password"
          dir="ltr"
          type="password"
          autoComplete="current-password"
          aria-invalid={Boolean(errors.password)}
          {...form.register("password")}
        />
      </Field>

      <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
        ورود به پنل مشتری
      </Button>

      <p className="text-center text-xs text-muted-foreground">
        حساب ندارید؟{" "}
        <Link href="/register" className="font-medium text-primary hover:underline">
          ثبت‌نام کنید
        </Link>
      </p>
    </form>
  );
}
