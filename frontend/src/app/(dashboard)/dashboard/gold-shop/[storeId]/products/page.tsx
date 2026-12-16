"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { Loader2, Package, Pencil, Plus, Trash2 } from "lucide-react";

import { GoldShopPage } from "@/components/gold-shop/gold-shop-page";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorBlock, LoadingBlock } from "@/components/shared/loading-block";
import { Pagination } from "@/components/shared/pagination";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useApiData, useDebouncedValue } from "@/hooks/use-api-data";
import { ApiError, api } from "@/lib/api";
import { formatNumber, toPersianDigits } from "@/lib/format";
import { goldWorkmanshipLabels, goldWorkmanshipOptions } from "@/lib/site";
import type { GoldCategory, GoldProduct, Paginated } from "@/lib/types";

export default function GoldShopProductsPage() {
  const params = useParams<{ storeId: string }>();

  return (
    <GoldShopPage
      storeId={params.storeId}
      active="products"
      title="محصولات"
      description="محصولات طلای همین فروشگاه. وزن به گرم و عیار به هزارم ذخیره می‌شود."
      actions={
        <Button asChild>
          <Link href={`/dashboard/gold-shop/${params.storeId}/products/new`}>
            <Plus className="size-4" aria-hidden="true" />
            محصول جدید
          </Link>
        </Button>
      }
    >
      <ProductsManager storeId={params.storeId} />
    </GoldShopPage>
  );
}

function ProductsManager({ storeId }: { storeId: string }) {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [active, setActive] = useState("");
  const [workmanshipType, setWorkmanshipType] = useState("");
  const [busyDelete, setBusyDelete] = useState<number | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const debouncedSearch = useDebouncedValue(search);

  const query = new URLSearchParams({ page: String(page), per_page: "10" });
  if (debouncedSearch.trim()) query.set("search", debouncedSearch.trim());
  if (categoryId) query.set("category_id", categoryId);
  if (active !== "") query.set("is_active", active);
  if (workmanshipType) query.set("workmanship_type", workmanshipType);

  const { data, loading, error, reload } = useApiData<Paginated<GoldProduct>>(
    `/stores/${storeId}/gold-shop/products?${query.toString()}`,
  );
  const { data: categoriesData } = useApiData<Paginated<GoldCategory>>(
    `/stores/${storeId}/gold-shop/categories?per_page=100`,
  );

  const products = data?.data ?? [];
  const categories = categoriesData?.data ?? [];

  const remove = async (product: GoldProduct) => {
    if (
      !window.confirm(
        `محصول «${product.name}» حذف شود؟ محصول به‌صورت حذف‌شده علامت می‌خورد و دیگر در فهرست نمایش داده نمی‌شود.`,
      )
    ) {
      return;
    }
    setMessage(null);
    setDeleteError(null);
    setBusyDelete(product.id);
    try {
      const response = await api.delete<{ message: string }>(
        `/stores/${storeId}/gold-shop/products/${product.id}`,
      );
      setMessage(response.message ?? "محصول حذف شد.");
      await reload();
    } catch (requestError) {
      setDeleteError(
        requestError instanceof ApiError ? requestError.message : "حذف محصول انجام نشد.",
      );
    } finally {
      setBusyDelete(null);
    }
  };

  return (
    <div className="space-y-4">
      {message ? (
        <Alert variant="success">
          <AlertDescription>{message}</AlertDescription>
        </Alert>
      ) : null}
      {deleteError ? (
        <Alert variant="destructive">
          <AlertDescription>{deleteError}</AlertDescription>
        </Alert>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Input
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(1);
          }}
          placeholder="جست‌وجوی نام، نشانه یا کد محصول"
          aria-label="جست‌وجوی محصولات"
        />
        <NativeSelect
          value={categoryId}
          onChange={(event) => {
            setCategoryId(event.target.value);
            setPage(1);
          }}
          aria-label="فیلتر دسته‌بندی"
        >
          <option value="">همه دسته‌بندی‌ها</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </NativeSelect>
        <NativeSelect
          value={workmanshipType}
          onChange={(event) => {
            setWorkmanshipType(event.target.value);
            setPage(1);
          }}
          aria-label="فیلتر نوع اجرت"
        >
          <option value="">همه انواع اجرت</option>
          {goldWorkmanshipOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </NativeSelect>
        <NativeSelect
          value={active}
          onChange={(event) => {
            setActive(event.target.value);
            setPage(1);
          }}
          aria-label="فیلتر وضعیت محصول"
        >
          <option value="">همه وضعیت‌ها</option>
          <option value="1">فعال</option>
          <option value="0">غیرفعال</option>
        </NativeSelect>
      </div>

      {loading ? (
        <LoadingBlock label="در حال دریافت محصولات…" />
      ) : error ? (
        <ErrorBlock message={error} onRetry={reload} />
      ) : products.length === 0 ? (
        <EmptyState
          icon={Package}
          title="محصولی پیدا نشد"
          description="با دکمه «محصول جدید» اولین محصول فروشگاه طلا را بسازید یا فیلترها را تغییر دهید."
        />
      ) : (
        <>
          <div className="overflow-hidden rounded-2xl border border-border bg-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>محصول</TableHead>
                  <TableHead>دسته‌بندی</TableHead>
                  <TableHead>وزن (گرم)</TableHead>
                  <TableHead>عیار</TableHead>
                  <TableHead>اجرت</TableHead>
                  <TableHead>تصاویر</TableHead>
                  <TableHead>وضعیت</TableHead>
                  <TableHead className="text-end">عملیات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {products.map((product) => (
                  <TableRow key={product.id}>
                    <TableCell>
                      <p className="font-medium text-ink">{product.name}</p>
                      <p className="text-xs text-muted-foreground" dir="ltr">
                        {product.slug}
                        {product.product_code ? ` · ${product.product_code}` : ""}
                      </p>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {product.category?.name ?? "—"}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatNumber(product.weight)}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {toPersianDigits(product.purity)}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {goldWorkmanshipLabels[product.workmanship_type] ?? product.workmanship_type}
                      <span className="ms-1 text-xs">
                        ({formatNumber(product.workmanship_value)}
                        {product.workmanship_type === "percentage" ? "٪" : ""})
                      </span>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {toPersianDigits(product.images?.length ?? 0)}
                    </TableCell>
                    <TableCell>
                      <Badge variant={product.is_active ? "success" : "secondary"}>
                        {product.is_active ? "فعال" : "غیرفعال"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-1">
                        <Button asChild variant="ghost" size="iconSm">
                          <Link
                            href={`/dashboard/gold-shop/${storeId}/products/${product.id}`}
                            aria-label={`ویرایش ${product.name}`}
                          >
                            <Pencil className="size-4" aria-hidden="true" />
                          </Link>
                        </Button>
                        <Button
                          variant="ghost"
                          size="iconSm"
                          className="text-rose-600"
                          onClick={() => void remove(product)}
                          disabled={busyDelete === product.id}
                          aria-label={`حذف ${product.name}`}
                        >
                          {busyDelete === product.id ? (
                            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                          ) : (
                            <Trash2 className="size-4" aria-hidden="true" />
                          )}
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          {data ? <Pagination meta={data.meta} onPageChange={setPage} /> : null}
        </>
      )}
    </div>
  );
}
