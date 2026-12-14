"use client";

import { KeyRound, LogOut, Loader2, UserRound } from "lucide-react";
import { useState } from "react";

import { PasswordForm, ProfileForm } from "@/components/dashboard/profile-forms";
import { useSession } from "@/components/providers/session-provider";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

export default function ProfilePage() {
  const { logout } = useSession();
  const [loggingOut, setLoggingOut] = useState(false);

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-xl font-bold text-ink">پروفایل من</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          اطلاعات حساب خود را ویرایش کنید یا گذرواژه را تغییر دهید.
        </p>
      </header>

      <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-ink">
          <UserRound className="size-4 text-primary" aria-hidden="true" />
          اطلاعات شخصی
        </h2>
        <div className="mt-4">
          <ProfileForm />
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-ink">
          <KeyRound className="size-4 text-primary" aria-hidden="true" />
          تغییر گذرواژه
        </h2>
        <div className="mt-4">
          <PasswordForm />
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
        <h2 className="text-sm font-semibold text-ink">خروج از حساب</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          پس از خروج، برای دسترسی به پنل باید دوباره وارد شوید.
        </p>
        <Separator className="my-4" />
        <Button
          variant="outline"
          className="text-rose-600"
          onClick={() => {
            setLoggingOut(true);
            void logout().finally(() => setLoggingOut(false));
          }}
          disabled={loggingOut}
        >
          {loggingOut ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <LogOut className="size-4" aria-hidden="true" />
          )}
          خروج از حساب
        </Button>
      </section>
    </div>
  );
}
