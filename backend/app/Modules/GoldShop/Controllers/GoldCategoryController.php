<?php

namespace App\Modules\GoldShop\Controllers;

use App\Modules\GoldShop\Models\GoldCategory;
use App\Modules\GoldShop\Requests\StoreGoldCategoryRequest;
use App\Modules\GoldShop\Requests\UpdateGoldCategoryRequest;
use App\Modules\GoldShop\Resources\GoldCategoryResource;
use App\Models\Store;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\ValidationException;

class GoldCategoryController
{
    public function index(Request $request, Store $store): AnonymousResourceCollection
    {
        Gate::authorize('gold-shop.access', $store);

        $search = trim((string) $request->query('search', ''));

        $categories = GoldCategory::query()
            ->forStore($store->id)
            ->with('parent')
            ->withCount('products')
            ->when($search !== '', fn ($query) => $query->where(function ($inner) use ($search) {
                $like = '%'.$search.'%';
                $inner->whereLike('name', $like)->orWhereLike('slug', $like);
            }))
            ->when($request->has('is_active') && $request->query('is_active') !== '', function ($query) use ($request) {
                $query->where('is_active', $request->boolean('is_active'));
            })
            ->when($request->filled('parent_id'), function ($query) use ($request) {
                $parent = (string) $request->query('parent_id');
                if ($parent === 'root') {
                    $query->whereNull('parent_id');
                } elseif (ctype_digit($parent)) {
                    $query->where('parent_id', (int) $parent);
                }
            })
            ->orderBy('sort_order')
            ->orderBy('name')
            ->paginate($this->perPage($request))
            ->withQueryString();

        return GoldCategoryResource::collection($categories);
    }

    public function store(StoreGoldCategoryRequest $request, Store $store): JsonResponse
    {
        Gate::authorize('gold-shop.access', $store);
        $data = $request->validated();

        $category = GoldCategory::query()->create([
            'store_id' => $store->id,
            'name' => $data['name'],
            'slug' => $data['slug'],
            'description' => $data['description'] ?? null,
            'parent_id' => $data['parent_id'] ?? null,
            'sort_order' => $data['sort_order'] ?? 0,
            'is_active' => $data['is_active'] ?? true,
        ]);

        return response()->json([
            'message' => 'دسته‌بندی ساخته شد.',
            'data' => new GoldCategoryResource($category->fresh()->load('parent')->loadCount('products')),
        ], 201);
    }

    public function update(UpdateGoldCategoryRequest $request, Store $store, GoldCategory $category): JsonResponse
    {
        Gate::authorize('gold-shop.access', $store);
        $this->ensureOwned($store, $category);

        $data = $request->validated();
        $category->update($data);

        return response()->json([
            'message' => 'دسته‌بندی به‌روزرسانی شد.',
            'data' => new GoldCategoryResource($category->fresh()->load('parent')->loadCount('products')),
        ]);
    }

    public function destroy(Store $store, GoldCategory $category): JsonResponse
    {
        Gate::authorize('gold-shop.access', $store);
        $this->ensureOwned($store, $category);

        if ($category->children()->exists()) {
            throw ValidationException::withMessages([
                'category' => 'این دسته‌بندی زیرمجموعه دارد. ابتدا زیرمجموعه‌ها را جابه‌جا یا حذف کنید.',
            ]);
        }

        if ($category->products()->exists()) {
            throw ValidationException::withMessages([
                'category' => 'این دسته‌بندی محصول دارد. ابتدا محصولات را به دسته دیگری منتقل کنید.',
            ]);
        }

        $category->delete();

        return response()->json(['message' => 'دسته‌بندی حذف شد.']);
    }

    private function ensureOwned(Store $store, GoldCategory $category): void
    {
        if ($category->store_id !== $store->id) {
            abort(404);
        }
    }

    private function perPage(Request $request): int
    {
        return min(max((int) $request->query('per_page', 10), 1), 100);
    }
}
