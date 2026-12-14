"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, ShieldCheck } from "lucide-react";
import { useForm } from "react-hook-form";

import { Field } from "@/components/shared/field";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ApiError, api } from "@/lib/api";
import { loginSchema, type LoginValues } from "@/lib/validation";

export function AdminLoginForm() {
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
      await api.post("/admin/auth/login", values);
      const next = searchParams.get("next");
      router.replace(next && next.startsWith("/admin") ? next : "/admin");
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.errors.username) {
          form.setError("username", { message: error.errors.username[0] });
        } else {
          setFormError(error.message);
        }
      } else {
        setFormError("ارتباط با سرور برقرار نشد.");
      }
    }
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-white/60">
        <ShieldCheck className="size-4 text-aqua" aria-hidden="true" />
        این بخش فقط برای مدیران تانیور است.
      </div>

      {formError ? (
        <Alert variant="destructive">
          <AlertDescription>{formError}</AlertDescription>
        </Alert>
      ) : null}

      <Field label="نام کاربری" htmlFor="admin_username" required error={errors.username?.message}>
        <Input
          id="admin_username"
          dir="ltr"
          autoComplete="username"
          className="border-white/15 bg-white/5 text-white placeholder:text-white/30"
          aria-invalid={Boolean(errors.username)}
          {...form.register("username")}
        />
      </Field>

      <Field label="گذرواژه" htmlFor="admin_password" required error={errors.password?.message}>
        <Input
          id="admin_password"
          dir="ltr"
          type="password"
          autoComplete="current-password"
          className="border-white/15 bg-white/5 text-white placeholder:text-white/30"
          aria-invalid={Boolean(errors.password)}
          {...form.register("password")}
        />
      </Field>

      <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
        ورود به پنل مدیریت
      </Button>

      <p className="text-center text-xs text-white/45">
        <Link href="/" className="hover:text-white">
          بازگشت به وب‌سایت تانیور
        </Link>
      </p>
    </form>
  );
}
