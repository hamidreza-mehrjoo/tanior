"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2, Save } from "lucide-react";

import { Field } from "@/components/shared/field";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { ApiError, api } from "@/lib/api";
import { goldWorkmanshipOptions } from "@/lib/site";
import type { GoldCategory, GoldProduct, GoldWorkmanshipType } from "@/lib/types";

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const decimalPattern = /^\d+(?:\.\d{1,3})?$/;

export function GoldProductForm({
  storeId,
  product,
  categories,
  onSaved,
}: {
  storeId: string;
  product?: GoldProduct;
  categories: GoldCategory[];
  onSaved?: (product: GoldProduct) => void;
}) {
  const router = useRouter();
  const editing = Boolean(product);

  const [categoryId, setCategoryId] = useState(product?.category_id ? String(product.category_id) : "");
  const [name, setName] = useState(product?.name ?? "");
  const [slug, setSlug] = useState(product?.slug ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [productCode, setProductCode] = useState(product?.product_code ?? "");
  const [weight, setWeight] = useState(product?.weight ?? "");
  const [purity, setPurity] = useState(product ? String(product.purity) : "750");
  const [workmanshipType, setWorkmanshipType] = useState<GoldWorkmanshipType>(
    product?.workmanship_type ?? "percentage",
  );
  const [workmanshipValue, setWorkmanshipValue] = useState(product?.workmanship_value ?? "0");
  const [stoneDescription, setStoneDescription] = useState(product?.stone_description ?? "");
  const [sortOrder, setSortOrder] = useState(product ? String(product.sort_order) : "0");
  const [isActive, setIsActive] = useState(product?.is_active ?? true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const submit = async () => {
    setMessage(null);
    setFormError(null);

    const cleanSlug = slug.trim().toLowerCase();
    if (!name.trim()) return setFormError("نام محصول را وارد کنید.");
    if (!slugPattern.test(cleanSlug)) {
      return setFormError("نشانه (slug) باید با حروف کوچک انگلیسی، عدد و خط تیره باشد.");
    }
    if (!decimalPattern.test(weight.trim()) || Number(weight) <= 0) {
      return setFormError("وزن باید عددی بزرگ‌تر از صفر و حداکثر با ۳ رقم اعشار باشد.");
    }
    const purityNumber = Number(purity);
    if (!Number.isInteger(purityNumber) || purityNumber < 1 || purityNumber > 999) {
      return setFormError("عیار باید عددی صحیح بین ۱ تا ۹۹۹ باشد؛ مثلاً ۷۵۰ برای ۱۸ عیار.");
    }
    if (!decimalPattern.test(workmanshipValue.trim())) {
      return setFormError("مقدار اجرت باید عددی نامنفی و حداکثر با ۳ رقم اعشار باشد.");
    }
    if (workmanshipType === "percentage" && Number(workmanshipValue) > 100) {
      return setFormError("اجرت درصدی نمی‌تواند بیشتر از ۱۰۰ درصد باشد.");
    }

    setSaving(true);
    try {
      const payload = {
        category_id: categoryId ? Number(categoryId) : null,
        name: name.trim(),
        slug: cleanSlug,
        description: description.trim() || null,
        product_code: productCode.trim() || null,
        weight: weight.trim(),
        purity: purityNumber,
        workmanship_type: workmanshipType,
        workmanship_value: workmanshipValue.trim(),
        stone_description: stoneDescription.trim() || null,
        sort_order: Number(sortOrder) || 0,
        is_active: isActive,
      };

      if (editing && product) {
        const response = await api.patch<{ message: string; data: GoldProduct }>(
          `/stores/${storeId}/gold-shop/products/${product.id}`,
          payload,
        );
        setMessage(response.message ?? "محصول به‌روزرسانی شد.");
        onSaved?.(response.data);
      } else {
        const response = await api.post<{ message: string; data: GoldProduct }>(
          `/stores/${storeId}/gold-shop/products`,
          payload,
        );
        router.push(`/dashboard/gold-shop/${storeId}/products/${response.data.id}`);
      }
    } catch (requestError) {
      setFormError(
        requestError instanceof ApiError
          ? (Object.values(requestError.errors)[0]?.[0] ?? requestError.message)
          : "ذخیره محصول انجام نشد.",
      );
    } finally {
      setSaving(false);
    }
  };

  const workmanshipHint =
    workmanshipType === "percentage"
      ? "درصدی از ارزش طلا؛ بین ۰ تا ۱۰۰."
      : workmanshipType === "per_gram"
        ? "مبلغ اجرت به ازای هر گرم."
        : "مبلغ ثابت اجرت برای هر قطعه.";

  return (
    <form
      className="space-y-5"
      onSubmit={(event) => {
        event.preventDefault();
        void submit();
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
        <h2 className="text-sm font-semibold text-ink">اطلاعات محصول</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="نام محصول" htmlFor="gold_product_name" required>
            <Input
              id="gold_product_name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="مثلاً انگشتر طرح رز"
            />
          </Field>
          <Field
            label="نشانه (slug)"
            htmlFor="gold_product_slug"
            required
            hint="حروف کوچک انگلیسی، عدد و خط تیره"
          >
            <Input
              id="gold_product_slug"
              dir="ltr"
              value={slug}
              onChange={(event) => setSlug(event.target.value)}
              placeholder="rose-ring"
            />
          </Field>
          <Field label="دسته‌بندی" htmlFor="gold_product_category">
            <NativeSelect
              id="gold_product_category"
              value={categoryId}
              onChange={(event) => setCategoryId(event.target.value)}
            >
              <option value="">بدون دسته‌بندی</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.parent ? `${category.parent.name} / ` : ""}
                  {category.name}
                </option>
              ))}
            </NativeSelect>
          </Field>
          <Field label="کد محصول" htmlFor="gold_product_code">
            <Input
              id="gold_product_code"
              dir="ltr"
              value={productCode}
              onChange={(event) => setProductCode(event.target.value)}
              placeholder="RG-001"
            />
          </Field>
          <Field label="توضیحات" htmlFor="gold_product_description" className="sm:col-span-2">
            <Textarea
              id="gold_product_description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="توضیح کوتاه درباره محصول"
            />
          </Field>
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
        <h2 className="text-sm font-semibold text-ink">مشخصات طلا و اجرت</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Field label="وزن (گرم)" htmlFor="gold_product_weight" required hint="حداکثر ۳ رقم اعشار">
            <Input
              id="gold_product_weight"
              dir="ltr"
              inputMode="decimal"
              value={weight}
              onChange={(event) => setWeight(event.target.value)}
              placeholder="4.250"
            />
          </Field>
          <Field
            label="عیار (هزارم)"
            htmlFor="gold_product_purity"
            required
            hint="۷۵۰ = ۱۸ عیار، ۹۱۶ = ۲۲ عیار، ۹۹۹ = ۲۴ عیار"
          >
            <Input
              id="gold_product_purity"
              dir="ltr"
              type="number"
              min={1}
              max={999}
              step={1}
              value={purity}
              onChange={(event) => setPurity(event.target.value)}
            />
          </Field>
          <Field label="نوع اجرت" htmlFor="gold_product_workmanship_type" required>
            <NativeSelect
              id="gold_product_workmanship_type"
              value={workmanshipType}
              onChange={(event) => setWorkmanshipType(event.target.value as GoldWorkmanshipType)}
            >
              {goldWorkmanshipOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </NativeSelect>
          </Field>
          <Field
            label="مقدار اجرت"
            htmlFor="gold_product_workmanship_value"
            required
            hint={workmanshipHint}
          >
            <Input
              id="gold_product_workmanship_value"
              dir="ltr"
              inputMode="decimal"
              value={workmanshipValue}
              onChange={(event) => setWorkmanshipValue(event.target.value)}
              placeholder="12.500"
            />
          </Field>
          <Field label="ترتیب نمایش" htmlFor="gold_product_sort_order">
            <Input
              id="gold_product_sort_order"
              dir="ltr"
              type="number"
              min={0}
              value={sortOrder}
              onChange={(event) => setSortOrder(event.target.value)}
            />
          </Field>
          <Field label="توضیح سنگ" htmlFor="gold_product_stone" className="sm:col-span-2 lg:col-span-3">
            <Textarea
              id="gold_product_stone"
              value={stoneDescription}
              onChange={(event) => setStoneDescription(event.target.value)}
              placeholder="نوع سنگ، وزن سنگ و توضیحات نگین"
            />
          </Field>
        </div>
        <label className="mt-4 flex items-center gap-2 text-sm text-ink">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(event) => setIsActive(event.target.checked)}
            className="size-4 accent-[var(--primary)]"
          />
          محصول فعال است
        </label>
      </section>

      <div className="flex flex-wrap items-center justify-end gap-2">
        <Button asChild variant="outline">
          <Link href={`/dashboard/gold-shop/${storeId}/products`}>انصراف</Link>
        </Button>
        <Button type="submit" disabled={saving}>
          {saving ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <Save className="size-4" aria-hidden="true" />
          )}
          {editing ? "ذخیره تغییرات" : "ساخت محصول"}
        </Button>
      </div>
    </form>
  );
}
