"use client";

import { useParams } from "next/navigation";
import { useRef, useState } from "react";
import { ImagePlus, Loader2, Star, Trash2 } from "lucide-react";

import { GoldShopPage } from "@/components/gold-shop/gold-shop-page";
import { GoldProductForm } from "@/components/gold-shop/product-form";
import { Field } from "@/components/shared/field";
import { ErrorBlock, LoadingBlock } from "@/components/shared/loading-block";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useApiData } from "@/hooks/use-api-data";
import { ApiError, api } from "@/lib/api";
import { toPersianDigits } from "@/lib/format";
import type { GoldCategory, GoldProduct, GoldProductImage, Paginated } from "@/lib/types";

export default function GoldShopProductDetailPage() {
  const params = useParams<{ storeId: string; id: string }>();

  return (
    <GoldShopPage
      storeId={params.storeId}
      active="products"
      title="ویرایش محصول"
      description="مشخصات محصول و تصاویر آن را مدیریت کنید."
    >
      <ProductDetail storeId={params.storeId} productId={params.id} />
    </GoldShopPage>
  );
}

function ProductDetail({ storeId, productId }: { storeId: string; productId: string }) {
  const {
    data: productData,
    loading: productLoading,
    error: productError,
    reload: reloadProduct,
  } = useApiData<{ data: GoldProduct }>(
    `/stores/${storeId}/gold-shop/products/${productId}`,
  );
  const {
    data: categoriesData,
    loading: categoriesLoading,
    error: categoriesError,
    reload: reloadCategories,
  } = useApiData<Paginated<GoldCategory>>(
    `/stores/${storeId}/gold-shop/categories?per_page=100`,
  );

  const product = productData?.data;

  if (productLoading || categoriesLoading) {
    return <LoadingBlock label="در حال دریافت محصول…" />;
  }
  if (productError) return <ErrorBlock message={productError} onRetry={reloadProduct} />;
  if (categoriesError) return <ErrorBlock message={categoriesError} onRetry={reloadCategories} />;
  if (!product) return <ErrorBlock message="محصول پیدا نشد." onRetry={reloadProduct} />;

  return (
    <div className="space-y-5">
      <GoldProductForm
        key={`${product.id}-${product.updated_at}`}
        storeId={storeId}
        product={product}
        categories={categoriesData?.data ?? []}
        onSaved={() => void reloadProduct()}
      />
      <ProductImages
        storeId={storeId}
        productId={product.id}
        images={product.images ?? []}
        onChanged={reloadProduct}
      />
    </div>
  );
}

function ProductImages({
  storeId,
  productId,
  images,
  onChanged,
}: {
  storeId: string;
  productId: number;
  images: GoldProductImage[];
  onChanged: () => Promise<void>;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [altText, setAltText] = useState("");
  const [isPrimary, setIsPrimary] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [busyImage, setBusyImage] = useState<number | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const basePath = `/stores/${storeId}/gold-shop/products/${productId}/images`;

  const upload = async () => {
    setMessage(null);
    setError(null);
    const file = fileInputRef.current?.files?.[0];
    if (!file) {
      setError("فایل تصویر را انتخاب کنید.");
      return;
    }
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("فقط تصویر JPG، PNG یا WebP مجاز است.");
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setError("حجم تصویر حداکثر ۴ مگابایت است.");
      return;
    }

    const formData = new FormData();
    formData.append("image", file);
    if (altText.trim()) formData.append("alt_text", altText.trim());
    formData.append("is_primary", isPrimary ? "1" : "0");

    setUploading(true);
    try {
      const response = await api.upload<{ message: string }>(basePath, formData);
      setMessage(response.message ?? "تصویر افزوده شد.");
      setAltText("");
      setIsPrimary(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
      await onChanged();
    } catch (requestError) {
      setError(
        requestError instanceof ApiError
          ? (Object.values(requestError.errors)[0]?.[0] ?? requestError.message)
          : "بارگذاری تصویر انجام نشد.",
      );
    } finally {
      setUploading(false);
    }
  };

  const setPrimary = async (image: GoldProductImage) => {
    setMessage(null);
    setError(null);
    setBusyImage(image.id);
    try {
      const response = await api.patch<{ message: string }>(`${basePath}/${image.id}`, {
        is_primary: true,
      });
      setMessage(response.message ?? "تصویر اصلی تغییر کرد.");
      await onChanged();
    } catch (requestError) {
      setError(
        requestError instanceof ApiError ? requestError.message : "تغییر تصویر اصلی انجام نشد.",
      );
    } finally {
      setBusyImage(null);
    }
  };

  const remove = async (image: GoldProductImage) => {
    if (!window.confirm("این تصویر حذف شود؟ فایل تصویر از فضای ذخیره‌سازی پاک می‌شود.")) {
      return;
    }
    setMessage(null);
    setError(null);
    setBusyImage(image.id);
    try {
      const response = await api.delete<{ message: string }>(`${basePath}/${image.id}`);
      setMessage(response.message ?? "تصویر حذف شد.");
      await onChanged();
    } catch (requestError) {
      setError(requestError instanceof ApiError ? requestError.message : "حذف تصویر انجام نشد.");
    } finally {
      setBusyImage(null);
    }
  };

  return (
    <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-ink">
          <ImagePlus className="size-4 text-primary" aria-hidden="true" />
          تصاویر محصول
        </h2>
        <Badge variant="outline">{toPersianDigits(images.length)} تصویر</Badge>
      </div>
      <p className="mt-1 text-xs leading-6 text-muted-foreground">
        فرمت JPG، PNG یا WebP تا ۴ مگابایت. فقط یک تصویر می‌تواند اصلی باشد.
      </p>

      {message ? (
        <Alert variant="success" className="mt-4">
          <AlertDescription>{message}</AlertDescription>
        </Alert>
      ) : null}
      {error ? (
        <Alert variant="destructive" className="mt-4">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}

      <div className="mt-4 grid gap-4 rounded-xl border border-border p-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <Field label="فایل تصویر" htmlFor="gold_product_image_file" required>
          <Input
            ref={fileInputRef}
            id="gold_product_image_file"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="pt-2.5"
          />
        </Field>
        <Field label="متن جایگزین (alt)" htmlFor="gold_product_image_alt">
          <Input
            id="gold_product_image_alt"
            value={altText}
            onChange={(event) => setAltText(event.target.value)}
            placeholder="مثلاً انگشتر طلای طرح رز"
          />
        </Field>
        <div className="flex flex-wrap items-center gap-3 sm:pb-1">
          <label className="flex items-center gap-2 text-sm text-ink">
            <input
              type="checkbox"
              checked={isPrimary}
              onChange={(event) => setIsPrimary(event.target.checked)}
              className="size-4 accent-[var(--primary)]"
            />
            تصویر اصلی
          </label>
          <Button onClick={() => void upload()} disabled={uploading}>
            {uploading ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <ImagePlus className="size-4" aria-hidden="true" />
            )}
            بارگذاری
          </Button>
        </div>
      </div>

      {images.length === 0 ? (
        <p className="mt-4 rounded-xl bg-muted px-3 py-4 text-xs text-muted-foreground">
          هنوز تصویری برای این محصول بارگذاری نشده است.
        </p>
      ) : (
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {images.map((image) => (
            <figure
              key={image.id}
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
              <figcaption className="flex items-center justify-between gap-2 p-3">
                <span className="min-w-0 truncate text-xs text-muted-foreground">
                  {image.alt_text ?? "بدون متن جایگزین"}
                </span>
                <div className="flex shrink-0 gap-1">
                  {!image.is_primary ? (
                    <Button
                      variant="ghost"
                      size="iconSm"
                      onClick={() => void setPrimary(image)}
                      disabled={busyImage === image.id}
                      aria-label="انتخاب به‌عنوان تصویر اصلی"
                    >
                      <Star className="size-4" aria-hidden="true" />
                    </Button>
                  ) : null}
                  <Button
                    variant="ghost"
                    size="iconSm"
                    className="text-rose-600"
                    onClick={() => void remove(image)}
                    disabled={busyImage === image.id}
                    aria-label="حذف تصویر"
                  >
                    {busyImage === image.id ? (
                      <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <Trash2 className="size-4" aria-hidden="true" />
                    )}
                  </Button>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      )}
    </section>
  );
}
