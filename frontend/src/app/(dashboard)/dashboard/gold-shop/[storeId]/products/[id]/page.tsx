"use client";

import { useParams } from "next/navigation";

import { GoldShopPage } from "@/components/gold-shop/gold-shop-page";
import { GoldProductForm } from "@/components/gold-shop/product-form";
import { ErrorBlock, LoadingBlock } from "@/components/shared/loading-block";
import { useApiData } from "@/hooks/use-api-data";
import type { GoldCategory, GoldProduct, Paginated } from "@/lib/types";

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
    <GoldProductForm
      key={`${product.id}-${product.updated_at}`}
      storeId={storeId}
      product={product}
      categories={categoriesData?.data ?? []}
      onSaved={() => void reloadProduct()}
    />
  );
}
