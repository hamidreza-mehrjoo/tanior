"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ImagePlus, Loader2, Save, Star, Trash2, X } from "lucide-react";

import { Field } from "@/components/shared/field";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { ApiError, api } from "@/lib/api";
import { formatNumber, toPersianDigits } from "@/lib/format";
import { goldPurityOptions } from "@/lib/site";
import type { GoldCategory, GoldPrices, GoldProduct, GoldProductImage } from "@/lib/types";

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const decimalPattern = /^\d+(?:\.\d{1,3})?$/;
const MAX_IMAGES = 5;
const allowedImageTypes = ["image/jpeg", "image/png", "image/webp"];
const maxImageSize = 4 * 1024 * 1024;

interface PendingImage {
  id: string;
  file: File;
  url: string;
}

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
  const [workmanshipValue, setWorkmanshipValue] = useState(product?.workmanship_value ?? "0");
  const [taxPercent, setTaxPercent] = useState(product?.tax_percent ?? "0");
  const [saleProfit, setSaleProfit] = useState(product?.sale_profit ?? "0");
  const [accessories, setAccessories] = useState(product?.accessories ?? "0");
  const [stoneDescription, setStoneDescription] = useState(product?.stone_description ?? "");
  const [sortOrder, setSortOrder] = useState(product ? String(product.sort_order) : "0");
  const [isActive, setIsActive] = useState(product?.is_active ?? true);
  const [goldPrices, setGoldPrices] = useState<GoldPrices | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [existingImages, setExistingImages] = useState<GoldProductImage[]>(
    product?.images ?? [],
  );
  const [pendingImages, setPendingImages] = useState<PendingImage[]>([]);
  const [busyImage, setBusyImage] = useState<number | null>(null);
  const pendingRef = useRef<PendingImage[]>([]);
  pendingRef.current = pendingImages;

  useEffect(() => {
    return () => {
      pendingRef.current.forEach((item) => URL.revokeObjectURL(item.url));
    };
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    api
      .get<{ data: GoldPrices | null }>("/gold-prices", controller.signal)
      .then((response) => {
        if (response.data) setGoldPrices(response.data);
      })
      .catch(() => {
        // Price display is optional; the form still works without it.
      });
    return () => controller.abort();
  }, []);

  const imageBasePath = product
    ? `/stores/${storeId}/gold-shop/products/${product.id}/images`
    : null;
  const totalImages = existingImages.length + pendingImages.length;

  const addFiles = (fileList: FileList | null) => {
    setFormError(null);
    if (!fileList || fileList.length === 0) return;

    const remaining = MAX_IMAGES - totalImages;
    if (remaining <= 0) {
      setFormError("حداکثر ۵ تصویر برای هر محصول مجاز است.");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    const accepted: PendingImage[] = [];
    let skipped = 0;
    for (const file of Array.from(fileList)) {
      if (accepted.length >= remaining) {
        skipped += 1;
        continue;
      }
      if (!allowedImageTypes.includes(file.type)) {
        setFormError("فقط تصویر JPG، PNG یا WebP مجاز است.");
        continue;
      }
      if (file.size > maxImageSize) {
        setFormError("حجم هر تصویر حداکثر ۴ مگابایت است.");
        continue;
      }
      accepted.push({
        id: `${file.name}-${file.size}-${Date.now()}-${accepted.length}`,
        file,
        url: URL.createObjectURL(file),
      });
    }

    if (accepted.length > 0) setPendingImages((prev) => [...prev, ...accepted]);
    if (skipped > 0) setFormError("حداکثر ۵ تصویر برای هر محصول مجاز است.");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const removePending = (id: string) => {
    setPendingImages((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target) URL.revokeObjectURL(target.url);
      return prev.filter((item) => item.id !== id);
    });
  };

  const removeExisting = async (image: GoldProductImage) => {
    if (!imageBasePath) return;
    if (!window.confirm("این تصویر حذف شود؟")) return;
    setFormError(null);
    setBusyImage(image.id);
    try {
      await api.delete(`${imageBasePath}/${image.id}`);
      setExistingImages((prev) => prev.filter((item) => item.id !== image.id));
    } catch (requestError) {
      setFormError(
        requestError instanceof ApiError ? requestError.message : "حذف تصویر انجام نشد.",
      );
    } finally {
      setBusyImage(null);
    }
  };

  const setPrimaryExisting = async (image: GoldProductImage) => {
    if (!imageBasePath) return;
    setFormError(null);
    setBusyImage(image.id);
    try {
      await api.patch(`${imageBasePath}/${image.id}`, { is_primary: true });
      setExistingImages((prev) =>
        prev.map((item) => ({ ...item, is_primary: item.id === image.id })),
      );
    } catch (requestError) {
      setFormError(
        requestError instanceof ApiError ? requestError.message : "تغییر تصویر اصلی انجام نشد.",
      );
    } finally {
      setBusyImage(null);
    }
  };

  const uploadPending = async (productId: number) => {
    for (let index = 0; index < pendingImages.length; index += 1) {
      const item = pendingImages[index];
      const formData = new FormData();
      formData.append("image", item.file);
      await api.upload(`/stores/${storeId}/gold-shop/products/${productId}/images`, formData);
    }
  };

  const purityNumber = Number(purity);
  const purityOptions = goldPurityOptions.some((option) => option.value === purityNumber)
    ? goldPurityOptions
    : [
        ...goldPurityOptions,
        { value: purityNumber, label: `${toPersianDigits(purityNumber)} هزارم` },
      ];

  const priceForPurity = (value: number): number | null => {
    if (goldPrices === null) return null;
    if (value === 999) return goldPrices.gold_24;
    if (value === 750) return goldPrices.gold_18;
    return Math.round((goldPrices.gold_24 * value) / 999);
  };

  const goldPricePerGram = priceForPurity(purityNumber);

  const weightNumber = Number(weight) || 0;
  const workmanshipPercent = Number(workmanshipValue) || 0;
  const taxPercentNumber = Number(taxPercent) || 0;
  const saleProfitNumber = Number(saleProfit) || 0;
  const accessoriesNumber = Number(accessories) || 0;

  const goldValue = goldPricePerGram ? weightNumber * goldPricePerGram : 0;
  const workmanshipCost = (goldValue * workmanshipPercent) / 100;
  const taxCost = ((goldValue + workmanshipCost) * taxPercentNumber) / 100;
  const totalPrice = goldValue + workmanshipCost + taxCost + saleProfitNumber + accessoriesNumber;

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
    if (!Number.isInteger(purityNumber) || purityNumber < 1 || purityNumber > 999) {
      return setFormError("عیار باید عددی صحیح بین ۱ تا ۹۹۹ باشد.");
    }
    if (!decimalPattern.test(workmanshipValue.trim())) {
      return setFormError("اجرت ساخت باید عددی نامنفی و حداکثر با ۳ رقم اعشار باشد.");
    }
    if (Number(workmanshipValue) > 100) {
      return setFormError("اجرت ساخت درصدی نمی‌تواند بیشتر از ۱۰۰ درصد باشد.");
    }
    if (!decimalPattern.test(taxPercent.trim()) || Number(taxPercent) > 100) {
      return setFormError("مالیات باید درصدی بین ۰ تا ۱۰۰ باشد.");
    }
    if (!decimalPattern.test(saleProfit.trim())) {
      return setFormError("سود فروش باید مبلغی نامنفی به ریال باشد.");
    }
    if (!decimalPattern.test(accessories.trim())) {
      return setFormError("متعلقات باید مبلغی نامنفی به ریال باشد.");
    }
    if (totalImages > MAX_IMAGES) {
      return setFormError("حداکثر ۵ تصویر برای هر محصول مجاز است.");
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
        workmanship_type: "percentage",
        workmanship_value: workmanshipValue.trim(),
        tax_percent: taxPercent.trim(),
        sale_profit: saleProfit.trim(),
        accessories: accessories.trim(),
        stone_description: stoneDescription.trim() || null,
        sort_order: Number(sortOrder) || 0,
        is_active: isActive,
      };

      if (editing && product) {
        const response = await api.patch<{ message: string; data: GoldProduct }>(
          `/stores/${storeId}/gold-shop/products/${product.id}`,
          payload,
        );
        try {
          await uploadPending(product.id);
        } catch (uploadError) {
          setFormError(
            uploadError instanceof ApiError
              ? (Object.values(uploadError.errors)[0]?.[0] ?? uploadError.message)
              : "بارگذاری تصویر انجام نشد.",
          );
          return;
        }
        pendingImages.forEach((item) => URL.revokeObjectURL(item.url));
        setPendingImages([]);
        setMessage(response.message ?? "محصول به‌روزرسانی شد.");
        onSaved?.(response.data);
      } else {
        const response = await api.post<{ message: string; data: GoldProduct }>(
          `/stores/${storeId}/gold-shop/products`,
          payload,
        );
        try {
          await uploadPending(response.data.id);
        } catch {
          // The product is saved; images can be added on the edit page.
        }
        pendingImages.forEach((item) => URL.revokeObjectURL(item.url));
        setPendingImages([]);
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
          <Field label="عیار" htmlFor="gold_product_purity" required>
            <NativeSelect
              id="gold_product_purity"
              value={purity}
              onChange={(event) => setPurity(event.target.value)}
            >
              {purityOptions.map((option) => {
                const price = priceForPurity(option.value);
                return (
                  <option key={option.value} value={option.value}>
                    {option.label}
                    {price !== null ? ` — هر گرم ${formatNumber(price)} ریال` : ""}
                  </option>
                );
              })}
            </NativeSelect>
          </Field>
          <Field
            label="اجرت ساخت (درصد)"
            htmlFor="gold_product_workmanship_value"
            required
            hint="درصدی از ارزش طلا؛ بین ۰ تا ۱۰۰."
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
          <Field
            label="مالیات (درصد)"
            htmlFor="gold_product_tax_percent"
            required
            hint="درصدی؛ بین ۰ تا ۱۰۰."
          >
            <Input
              id="gold_product_tax_percent"
              dir="ltr"
              inputMode="decimal"
              value={taxPercent}
              onChange={(event) => setTaxPercent(event.target.value)}
              placeholder="9"
            />
          </Field>
          <Field label="سود فروش (ریال)" htmlFor="gold_product_sale_profit" required>
            <Input
              id="gold_product_sale_profit"
              dir="ltr"
              inputMode="decimal"
              value={saleProfit}
              onChange={(event) => setSaleProfit(event.target.value)}
              placeholder="500000"
            />
          </Field>
          <Field label="متعلقات (ریال)" htmlFor="gold_product_accessories" required>
            <Input
              id="gold_product_accessories"
              dir="ltr"
              inputMode="decimal"
              value={accessories}
              onChange={(event) => setAccessories(event.target.value)}
              placeholder="150000"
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

        <div className="mt-5 rounded-xl border border-border bg-muted/40 p-4">
          <h3 className="text-xs font-semibold text-ink">قیمت‌گذاری بر اساس آخرین نرخ API</h3>
          {goldPrices ? (
            <>
              <div className="mt-3 grid gap-2 text-xs text-ink sm:grid-cols-2">
                <p>
                  هر گرم طلای ۲۴ عیار:{" "}
                  <span className="font-semibold" dir="ltr">
                    {formatNumber(goldPrices.gold_24)}
                  </span>{" "}
                  ریال
                </p>
                <p>
                  هر گرم طلای ۱۸ عیار:{" "}
                  <span className="font-semibold" dir="ltr">
                    {formatNumber(goldPrices.gold_18)}
                  </span>{" "}
                  ریال
                </p>
                <p className="sm:col-span-2">
                  هر گرم طلای {toPersianDigits(purityNumber)} هزارم (عیار انتخاب‌شده):{" "}
                  <span className="font-semibold" dir="ltr">
                    {formatNumber(goldPricePerGram ?? 0)}
                  </span>{" "}
                  ریال
                </p>
              </div>

              <div className="mt-4 border-t border-border pt-3">
                <p className="mb-2 text-xs font-semibold text-ink">
                  آخرین نرخ هر گرم طلای همه عیارها
                </p>
                <div className="grid gap-2 text-xs sm:grid-cols-2">
                  {purityOptions.map((option) => {
                    const price = priceForPurity(option.value);
                    const selected = option.value === purityNumber;
                    return (
                      <div
                        key={option.value}
                        className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 ${
                          selected
                            ? "border-primary bg-primary/10 font-semibold text-ink"
                            : "border-border"
                        }`}
                      >
                        <span>{option.label}</span>
                        <span dir="ltr">
                          {price !== null ? `${formatNumber(price)} ریال` : "—"}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <dl className="mt-4 grid gap-2 border-t border-border pt-3 text-xs sm:grid-cols-2">
                <div className="flex justify-between gap-2">
                  <dt className="text-muted-foreground">ارزش طلا</dt>
                  <dd dir="ltr">{formatNumber(Math.round(goldValue))} ریال</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-muted-foreground">اجرت ساخت ({toPersianDigits(workmanshipPercent)}٪)</dt>
                  <dd dir="ltr">{formatNumber(Math.round(workmanshipCost))} ریال</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-muted-foreground">مالیات ({toPersianDigits(taxPercentNumber)}٪)</dt>
                  <dd dir="ltr">{formatNumber(Math.round(taxCost))} ریال</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-muted-foreground">سود فروش</dt>
                  <dd dir="ltr">{formatNumber(Math.round(saleProfitNumber))} ریال</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-muted-foreground">متعلقات</dt>
                  <dd dir="ltr">{formatNumber(Math.round(accessoriesNumber))} ریال</dd>
                </div>
                <div className="flex justify-between gap-2 font-semibold text-ink sm:col-span-2">
                  <dt>قیمت نهایی</dt>
                  <dd dir="ltr">{formatNumber(Math.round(totalPrice))} ریال</dd>
                </div>
              </dl>
            </>
          ) : (
            <p className="mt-2 text-xs text-muted-foreground">
              دریافت نرخ لحظه‌ای طلا از API ممکن نشد. پس از برقراری اتصال، نرخ‌ها نمایش داده می‌شود.
            </p>
          )}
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

      <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-ink">
            <ImagePlus className="size-4 text-primary" aria-hidden="true" />
            تصاویر محصول
          </h2>
          <Badge variant="outline">
            {toPersianDigits(totalImages)} از {toPersianDigits(MAX_IMAGES)} تصویر
          </Badge>
        </div>
        <p className="mt-1 text-xs leading-6 text-muted-foreground">
          فرمت JPG، PNG یا WebP تا ۴ مگابایت. حداکثر ۵ تصویر برای هر محصول.
        </p>

        <div className="mt-4">
          <Field label="انتخاب تصویر" htmlFor="gold_product_images">
            <Input
              ref={fileInputRef}
              id="gold_product_images"
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp"
              className="pt-2.5"
              disabled={totalImages >= MAX_IMAGES}
              onChange={(event) => addFiles(event.target.files)}
            />
          </Field>
        </div>

        {totalImages > 0 ? (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {existingImages.map((image) => (
              <figure
                key={`existing-${image.id}`}
                className="overflow-hidden rounded-xl border border-border bg-background"
              >
                <div className="relative aspect-square bg-muted">
                  {image.url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={image.url}
                      alt={image.alt_text ?? "تصویر محصول"}
                      className="size-full object-cover"
                    />
                  ) : null}
                  {image.is_primary ? (
                    <Badge variant="success" className="absolute top-2 right-2">
                      <Star className="size-3" aria-hidden="true" />
                      اصلی
                    </Badge>
                  ) : null}
                </div>
                <figcaption className="flex items-center justify-end gap-1 p-2">
                  {!image.is_primary ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="iconSm"
                      onClick={() => void setPrimaryExisting(image)}
                      disabled={busyImage === image.id}
                      aria-label="انتخاب به‌عنوان تصویر اصلی"
                    >
                      <Star className="size-4" aria-hidden="true" />
                    </Button>
                  ) : null}
                  <Button
                    type="button"
                    variant="ghost"
                    size="iconSm"
                    className="text-rose-600"
                    onClick={() => void removeExisting(image)}
                    disabled={busyImage === image.id}
                    aria-label="حذف تصویر"
                  >
                    {busyImage === image.id ? (
                      <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <Trash2 className="size-4" aria-hidden="true" />
                    )}
                  </Button>
                </figcaption>
              </figure>
            ))}
            {pendingImages.map((item) => (
              <figure
                key={item.id}
                className="overflow-hidden rounded-xl border border-dashed border-border bg-background"
              >
                <div className="relative aspect-square bg-muted">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.url}
                    alt={item.file.name}
                    className="size-full object-cover"
                  />
                  <Badge variant="outline" className="absolute top-2 right-2 bg-card">
                    ذخیره نشده
                  </Badge>
                </div>
                <figcaption className="flex items-center justify-between gap-2 p-2">
                  <span className="min-w-0 truncate text-xs text-muted-foreground" dir="ltr">
                    {item.file.name}
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="iconSm"
                    className="text-rose-600"
                    onClick={() => removePending(item.id)}
                    aria-label="حذف تصویر"
                  >
                    <X className="size-4" aria-hidden="true" />
                  </Button>
                </figcaption>
              </figure>
            ))}
          </div>
        ) : (
          <p className="mt-4 rounded-xl bg-muted px-3 py-4 text-xs text-muted-foreground">
            هنوز تصویری انتخاب نشده است.
          </p>
        )}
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
