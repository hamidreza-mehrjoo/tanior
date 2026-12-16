"use client";

import { useParams } from "next/navigation";
import { useState } from "react";
import { Loader2, Pencil, Plus, Save, Tags, Trash2, X } from "lucide-react";

import { GoldShopPage } from "@/components/gold-shop/gold-shop-page";
import { EmptyState } from "@/components/shared/empty-state";
import { Field } from "@/components/shared/field";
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
import { Textarea } from "@/components/ui/textarea";
import { useApiData, useDebouncedValue } from "@/hooks/use-api-data";
import { ApiError, api } from "@/lib/api";
import { toPersianDigits } from "@/lib/format";
import type { GoldCategory, Paginated } from "@/lib/types";

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export default function GoldShopCategoriesPage() {
  const params = useParams<{ storeId: string }>();

  return (
    <GoldShopPage
      storeId={params.storeId}
      active="categories"
      title="دسته‌بندی‌ها"
      description="دسته‌بندی‌های همین فروشگاه. دسته‌بندی والد باید متعلق به همین وب‌سایت باشد."
    >
      <CategoriesManager storeId={params.storeId} />
    </GoldShopPage>
  );
}

function CategoriesManager({ storeId }: { storeId: string }) {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search);

  const query = new URLSearchParams({ page: String(page), per_page: "10" });
  if (debouncedSearch.trim()) query.set("search", debouncedSearch.trim());

  const {
    data,
    loading,
    error,
    reload,
  } = useApiData<Paginated<GoldCategory>>(
    `/stores/${storeId}/gold-shop/categories?${query.toString()}`,
  );
  const { data: allData, reload: reloadAll } = useApiData<Paginated<GoldCategory>>(
    `/stores/${storeId}/gold-shop/categories?per_page=100`,
  );

  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<GoldCategory | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [parentId, setParentId] = useState("");
  const [sortOrder, setSortOrder] = useState("0");
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyDelete, setBusyDelete] = useState<number | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const categories = data?.data ?? [];
  const allCategories = allData?.data ?? [];

  const resetForm = () => {
    setEditing(null);
    setName("");
    setSlug("");
    setDescription("");
    setParentId("");
    setSortOrder("0");
    setIsActive(true);
    setFormError(null);
  };

  const openCreate = () => {
    resetForm();
    setMessage(null);
    setShowForm(true);
  };

  const openEdit = (category: GoldCategory) => {
    setEditing(category);
    setName(category.name);
    setSlug(category.slug);
    setDescription(category.description ?? "");
    setParentId(category.parent_id ? String(category.parent_id) : "");
    setSortOrder(String(category.sort_order));
    setIsActive(category.is_active);
    setFormError(null);
    setMessage(null);
    setShowForm(true);
  };

  const refreshLists = async () => {
    await Promise.all([reload(), reloadAll()]);
  };

  const save = async () => {
    setFormError(null);
    setMessage(null);

    const cleanSlug = slug.trim().toLowerCase();
    if (!name.trim()) return setFormError("نام دسته‌بندی را وارد کنید.");
    if (!slugPattern.test(cleanSlug)) {
      return setFormError("نشانه (slug) باید با حروف کوچک انگلیسی، عدد و خط تیره باشد.");
    }

    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        slug: cleanSlug,
        description: description.trim() || null,
        parent_id: parentId ? Number(parentId) : null,
        sort_order: Number(sortOrder) || 0,
        is_active: isActive,
      };

      const response = editing
        ? await api.patch<{ message: string }>(
            `/stores/${storeId}/gold-shop/categories/${editing.id}`,
            payload,
          )
        : await api.post<{ message: string }>(
            `/stores/${storeId}/gold-shop/categories`,
            payload,
          );

      setMessage(response.message ?? "دسته‌بندی ذخیره شد.");
      await refreshLists();
      resetForm();
      setShowForm(false);
    } catch (requestError) {
      setFormError(
        requestError instanceof ApiError
          ? (Object.values(requestError.errors)[0]?.[0] ?? requestError.message)
          : "ذخیره دسته‌بندی انجام نشد.",
      );
    } finally {
      setSaving(false);
    }
  };

  const remove = async (category: GoldCategory) => {
    if (!window.confirm(`دسته‌بندی «${category.name}» حذف شود؟ این کار قابل بازگشت نیست.`)) {
      return;
    }
    setMessage(null);
    setFormError(null);
    setBusyDelete(category.id);
    try {
      const response = await api.delete<{ message: string }>(
        `/stores/${storeId}/gold-shop/categories/${category.id}`,
      );
      setMessage(response.message ?? "دسته‌بندی حذف شد.");
      if (editing?.id === category.id) {
        resetForm();
        setShowForm(false);
      }
      await refreshLists();
    } catch (requestError) {
      setMessage(null);
      setFormError(
        requestError instanceof ApiError
          ? (Object.values(requestError.errors)[0]?.[0] ?? requestError.message)
          : "حذف دسته‌بندی انجام نشد.",
      );
    } finally {
      setBusyDelete(null);
    }
  };

  const parentOptions = allCategories.filter((category) => category.id !== editing?.id);

  return (
    <div className="space-y-4">
      {message ? (
        <Alert variant="success">
          <AlertDescription>{message}</AlertDescription>
        </Alert>
      ) : null}
      {formError && !showForm ? (
        <Alert variant="destructive">
          <AlertDescription>{formError}</AlertDescription>
        </Alert>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Input
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(1);
          }}
          placeholder="جست‌وجوی نام یا نشانه دسته‌بندی"
          aria-label="جست‌وجوی دسته‌بندی‌ها"
          className="max-w-sm"
        />
        <Button onClick={openCreate}>
          <Plus className="size-4" aria-hidden="true" />
          دسته‌بندی جدید
        </Button>
      </div>

      {showForm ? (
        <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-sm font-semibold text-ink">
              {editing ? `ویرایش دسته‌بندی «${editing.name}»` : "ساخت دسته‌بندی جدید"}
            </h2>
            <Button
              variant="ghost"
              size="iconSm"
              onClick={() => {
                resetForm();
                setShowForm(false);
              }}
              aria-label="بستن فرم"
            >
              <X className="size-4" aria-hidden="true" />
            </Button>
          </div>

          {formError ? (
            <Alert variant="destructive" className="mt-4">
              <AlertDescription>{formError}</AlertDescription>
            </Alert>
          ) : null}

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="نام دسته‌بندی" htmlFor="gold_category_name" required>
              <Input
                id="gold_category_name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="مثلاً انگشتر"
              />
            </Field>
            <Field
              label="نشانه (slug)"
              htmlFor="gold_category_slug"
              required
              hint="حروف کوچک انگلیسی، عدد و خط تیره"
            >
              <Input
                id="gold_category_slug"
                dir="ltr"
                value={slug}
                onChange={(event) => setSlug(event.target.value)}
                placeholder="rings"
              />
            </Field>
            <Field label="دسته‌بندی والد" htmlFor="gold_category_parent">
              <NativeSelect
                id="gold_category_parent"
                value={parentId}
                onChange={(event) => setParentId(event.target.value)}
              >
                <option value="">بدون والد (دسته اصلی)</option>
                {parentOptions.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </NativeSelect>
            </Field>
            <Field label="ترتیب نمایش" htmlFor="gold_category_sort">
              <Input
                id="gold_category_sort"
                dir="ltr"
                type="number"
                min={0}
                value={sortOrder}
                onChange={(event) => setSortOrder(event.target.value)}
              />
            </Field>
            <Field
              label="توضیحات"
              htmlFor="gold_category_description"
              className="sm:col-span-2"
            >
              <Textarea
                id="gold_category_description"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="توضیح کوتاه درباره این دسته‌بندی"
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
            دسته‌بندی فعال است
          </label>

          <div className="mt-4 flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => {
                resetForm();
                setShowForm(false);
              }}
              disabled={saving}
            >
              انصراف
            </Button>
            <Button onClick={() => void save()} disabled={saving}>
              {saving ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <Save className="size-4" aria-hidden="true" />
              )}
              {editing ? "ذخیره تغییرات" : "ساخت دسته‌بندی"}
            </Button>
          </div>
        </section>
      ) : null}

      {loading ? (
        <LoadingBlock label="در حال دریافت دسته‌بندی‌ها…" />
      ) : error ? (
        <ErrorBlock message={error} onRetry={reload} />
      ) : categories.length === 0 ? (
        <EmptyState
          icon={Tags}
          title="هنوز دسته‌بندی‌ای ندارید"
          description="با دکمه «دسته‌بندی جدید» اولین دسته‌بندی فروشگاه طلا را بسازید."
        />
      ) : (
        <>
          <div className="overflow-hidden rounded-2xl border border-border bg-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>نام</TableHead>
                  <TableHead>والد</TableHead>
                  <TableHead>ترتیب</TableHead>
                  <TableHead>محصولات</TableHead>
                  <TableHead>وضعیت</TableHead>
                  <TableHead className="text-end">عملیات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {categories.map((category) => (
                  <TableRow key={category.id}>
                    <TableCell>
                      <p className="font-medium text-ink">{category.name}</p>
                      <p className="text-xs text-muted-foreground" dir="ltr">
                        {category.slug}
                      </p>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {category.parent?.name ?? "—"}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {toPersianDigits(category.sort_order)}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {toPersianDigits(category.products_count ?? 0)}
                    </TableCell>
                    <TableCell>
                      <Badge variant={category.is_active ? "success" : "secondary"}>
                        {category.is_active ? "فعال" : "غیرفعال"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="iconSm"
                          onClick={() => openEdit(category)}
                          aria-label={`ویرایش ${category.name}`}
                        >
                          <Pencil className="size-4" aria-hidden="true" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="iconSm"
                          className="text-rose-600"
                          onClick={() => void remove(category)}
                          disabled={busyDelete === category.id}
                          aria-label={`حذف ${category.name}`}
                        >
                          {busyDelete === category.id ? (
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
