"use client";

import { useParams } from "next/navigation";

import { GoldShopPage } from "@/components/gold-shop/gold-shop-page";
import { GoldProductForm } from "@/components/gold-shop/product-form";
import { ErrorBlock, LoadingBlock } from "@/components/shared/loading-block";
import { useApiData } from "@/hooks/use-api-data";
import type { GoldCategory, Paginated } from "@/lib/types";

export default function GoldShopNewProductPage() {
  const params = useParams<{ storeId: string }>();

  return (
    <GoldShopPage
      storeId={params.storeId}
      active="products"
      title="محصول جدید"
      description="اطلاعات محصول طلا را وارد کنید. پس از ساخت محصول می‌توانید تصاویر آن را مدیریت کنید."
    >
      <NewProductForm storeId={params.storeId} />
    </GoldShopPage>
  );
}

function NewProductForm({ storeId }: { storeId: string }) {
  const { data, loading, error, reload } = useApiData<Paginated<GoldCategory>>(
    `/stores/${storeId}/gold-shop/categories?per_page=100`,
  );

  if (loading) return <LoadingBlock label="در حال دریافت دسته‌بندی‌ها…" />;
  if (error) return <ErrorBlock message={error} onRetry={reload} />;

  return <GoldProductForm storeId={storeId} categories={data?.data ?? []} />;
}
