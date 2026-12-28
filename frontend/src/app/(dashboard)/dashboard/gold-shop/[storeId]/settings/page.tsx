"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Loader2, Save } from "lucide-react";

import { GoldShopPage } from "@/components/gold-shop/gold-shop-page";
import { Field } from "@/components/shared/field";
import { ErrorBlock, LoadingBlock } from "@/components/shared/loading-block";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { useApiData } from "@/hooks/use-api-data";
import { ApiError, api } from "@/lib/api";
import { goldCurrencyOptions, goldPurityOptions } from "@/lib/site";
import type { GoldShopSettings } from "@/lib/types";

export default function GoldShopSettingsPage() {
  const params = useParams<{ storeId: string }>();

  return (
    <GoldShopPage
      storeId={params.storeId}
      active="settings"
      title="تنظیمات فروشگاه طلا"
      description="این تنظیمات فقط برای همین وب‌سایت ذخیره می‌شود و در وب‌سایت‌های دیگر اثری ندارد."
    >
      <SettingsForm storeId={params.storeId} />
    </GoldShopPage>
  );
}

function SettingsForm({ storeId }: { storeId: string }) {
  const { data, loading, error, reload } = useApiData<{ data: GoldShopSettings }>(
    `/stores/${storeId}/gold-shop/settings`,
  );

  const [displayName, setDisplayName] = useState("");
  const [currency, setCurrency] = useState("IRT");
  const [defaultPurity, setDefaultPurity] = useState("");
  const [showWeight, setShowWeight] = useState(true);
  const [showWorkmanship, setShowWorkmanship] = useState(true);
  const [showProductCode, setShowProductCode] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    const settings = data?.data;
    if (!settings) return;
    setDisplayName(settings.shop_display_name ?? "");
    setCurrency(settings.currency);
    setDefaultPurity(settings.default_purity ? String(settings.default_purity) : "");
    setShowWeight(settings.show_product_weight);
    setShowWorkmanship(settings.show_workmanship);
    setShowProductCode(settings.show_product_code);
  }, [data]);

  const save = async () => {
    setMessage(null);
    setFormError(null);

    if (defaultPurity.trim()) {
      const purity = Number(defaultPurity);
      if (purity !== 750 && purity !== 999) {
        setFormError("عیار پیش‌فرض فقط می‌تواند ۱۸ (۷۵۰) یا ۲۴ (۹۹۹) باشد.");
        return;
      }
    }

    setSaving(true);
    try {
      const response = await api.patch<{ message: string; data: GoldShopSettings }>(
        `/stores/${storeId}/gold-shop/settings`,
        {
          shop_display_name: displayName.trim() || null,
          currency,
          default_purity: defaultPurity.trim() ? Number(defaultPurity) : null,
          show_product_weight: showWeight,
          show_workmanship: showWorkmanship,
          show_product_code: showProductCode,
        },
      );
      setMessage(response.message ?? "تنظیمات ذخیره شد.");
      await reload();
    } catch (requestError) {
      setFormError(
        requestError instanceof ApiError
          ? (Object.values(requestError.errors)[0]?.[0] ?? requestError.message)
          : "ذخیره تنظیمات انجام نشد.",
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingBlock label="در حال دریافت تنظیمات…" />;
  if (error) return <ErrorBlock message={error} onRetry={reload} />;

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        void save();
      }}
    >
      {message ? (
        <Alert variant="success">
          <AlertDescription>{message}</AlertDescription>
        </Alert>
      ) : null}
      {formError ? (
        <Alert variant="destructive">
          <AlertDescription>{formError}</AlertDescription>
        </Alert>
      ) : null}

      <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
        <h2 className="text-sm font-semibold text-ink">اطلاعات نمایشی</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="نام نمایشی فروشگاه" htmlFor="gold_setting_display_name">
            <Input
              id="gold_setting_display_name"
              value={displayName}
              onChange={(event) => setDisplayName(event.target.value)}
              placeholder="مثلاً گالری طلای درخشان"
            />
          </Field>
          <Field label="واحد پول" htmlFor="gold_setting_currency" required>
            <NativeSelect
              id="gold_setting_currency"
              value={currency}
              onChange={(event) => setCurrency(event.target.value)}
            >
              {goldCurrencyOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </NativeSelect>
          </Field>
          <Field
            label="عیار پیش‌فرض"
            htmlFor="gold_setting_default_purity"
            hint="اختیاری؛ فقط ۱۸ یا ۲۴ عیار"
          >
            <NativeSelect
              id="gold_setting_default_purity"
              value={defaultPurity}
              onChange={(event) => setDefaultPurity(event.target.value)}
            >
              <option value="">بدون عیار پیش‌فرض</option>
              {goldPurityOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </NativeSelect>
          </Field>
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
        <h2 className="text-sm font-semibold text-ink">نمایش مشخصات محصول</h2>
        <p className="mt-1 text-xs text-muted-foreground">
          انتخاب کنید کدام مشخصات در نمایش محصولات این فروشگاه نشان داده شود.
        </p>
        <div className="mt-4 space-y-3 text-sm text-ink">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={showWeight}
              onChange={(event) => setShowWeight(event.target.checked)}
              className="size-4 accent-[var(--primary)]"
            />
            نمایش وزن محصول
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={showWorkmanship}
              onChange={(event) => setShowWorkmanship(event.target.checked)}
              className="size-4 accent-[var(--primary)]"
            />
            نمایش اجرت
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={showProductCode}
              onChange={(event) => setShowProductCode(event.target.checked)}
              className="size-4 accent-[var(--primary)]"
            />
            نمایش کد محصول
          </label>
        </div>
      </section>

      <div className="flex justify-end">
        <Button type="submit" disabled={saving}>
          {saving ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <Save className="size-4" aria-hidden="true" />
          )}
          ذخیره تنظیمات
        </Button>
      </div>
    </form>
  );
}
