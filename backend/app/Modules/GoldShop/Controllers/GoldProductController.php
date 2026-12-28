<?php

namespace App\Modules\GoldShop\Controllers;

use App\Models\Store;
use App\Modules\GoldShop\Models\GoldProduct;
use App\Modules\GoldShop\Requests\StoreGoldProductRequest;
use App\Modules\GoldShop\Requests\UpdateGoldProductRequest;
use App\Modules\GoldShop\Resources\GoldProductResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Gate;

class GoldProductController
{
    public function index(Request $request, Store $store): AnonymousResourceCollection
    {
        Gate::authorize('gold-shop.access', $store);

        $search = trim((string) $request->query('search', ''));
        $sort = (string) $request->query('sort', 'sort_order');
        $direction = strtolower((string) $request->query('direction', 'asc')) === 'desc' ? 'desc' : 'asc';
        $sortable = ['sort_order', 'name', 'weight', 'purity', 'created_at'];
        if (! in_array($sort, $sortable, true)) {
            $sort = 'sort_order';
        }

        $products = GoldProduct::query()
            ->forStore($store->id)
            ->with(['category', 'images'])
            ->when($search !== '', fn ($query) => $query->where(function ($inner) use ($search) {
                $like = '%'.$search.'%';
                $inner->whereLike('name', $like)
                    ->orWhereLike('slug', $like)
                    ->orWhereLike('product_code', $like);
            }))
            ->when($request->filled('category_id') && ctype_digit((string) $request->query('category_id')), function ($query) use ($request) {
                $query->where('category_id', (int) $request->query('category_id'));
            })
            ->when($request->has('is_active') && $request->query('is_active') !== '', function ($query) use ($request) {
                $query->where('is_active', $request->boolean('is_active'));
            })
            ->when($request->filled('purity') && ctype_digit((string) $request->query('purity')), function ($query) use ($request) {
                $query->where('purity', (int) $request->query('purity'));
            })
            ->when($request->filled('workmanship_type'), function ($query) use ($request) {
                $query->where('workmanship_type', (string) $request->query('workmanship_type'));
            })
            ->orderBy($sort, $direction)
            ->orderBy('id')
            ->paginate($this->perPage($request))
            ->withQueryString();

        return GoldProductResource::collection($products);
    }

    public function checkSlug(Request $request, Store $store): JsonResponse
    {
        Gate::authorize('gold-shop.access', $store);

        $slug = is_string($request->query('slug')) ? strtolower(trim($request->query('slug'))) : '';
        $valid = $slug !== ''
            && mb_strlen($slug) <= 150
            && preg_match('/^[a-z0-9]+(?:-[a-z0-9]+)*$/', $slug) === 1;
        $ignoreId = ctype_digit((string) $request->query('ignore')) ? (int) $request->query('ignore') : 0;

        $exists = $valid && GoldProduct::query()
            ->forStore($store->id)
            ->where('slug', $slug)
            ->when($ignoreId > 0, fn ($query) => $query->where('id', '!=', $ignoreId))
            ->exists();

        return response()->json([
            'data' => [
                'slug' => $slug,
                'valid' => $valid,
                'available' => $valid && ! $exists,
            ],
        ]);
    }

    public function store(StoreGoldProductRequest $request, Store $store): JsonResponse
    {
        Gate::authorize('gold-shop.access', $store);
        $data = $request->validated();

        $product = GoldProduct::query()->create(array_merge($data, [
            'store_id' => $store->id,
            'sort_order' => $data['sort_order'] ?? 0,
            'is_active' => $data['is_active'] ?? true,
            'is_available' => $data['is_available'] ?? true,
            'workmanship_type' => GoldProduct::WORKMANSHIP_PERCENTAGE,
            'workmanship_value' => $data['workmanship_value'] ?? 0,
            'tax_percent' => $data['tax_percent'] ?? 0,
            'sale_profit' => $data['sale_profit'] ?? 0,
            'accessories' => $data['accessories'] ?? 0,
        ]));

        return response()->json([
            'message' => 'محصول ساخته شد.',
            'data' => new GoldProductResource($product->fresh()->load(['category', 'images'])),
        ], 201);
    }

    public function show(Store $store, GoldProduct $product): JsonResponse
    {
        Gate::authorize('gold-shop.access', $store);
        $this->ensureOwned($store, $product);

        return response()->json([
            'data' => new GoldProductResource($product->load(['category', 'images'])),
        ]);
    }

    public function update(UpdateGoldProductRequest $request, Store $store, GoldProduct $product): JsonResponse
    {
        Gate::authorize('gold-shop.access', $store);
        $this->ensureOwned($store, $product);

        $product->update($request->validated());

        return response()->json([
            'message' => 'محصول به‌روزرسانی شد.',
            'data' => new GoldProductResource($product->fresh()->load(['category', 'images'])),
        ]);
    }

    public function destroy(Store $store, GoldProduct $product): JsonResponse
    {
        Gate::authorize('gold-shop.access', $store);
        $this->ensureOwned($store, $product);

        $product->delete();

        return response()->json(['message' => 'محصول حذف شد. تصاویر و داده‌های آن تا زمان بازیابی باقی می‌مانند.']);
    }

    private function ensureOwned(Store $store, GoldProduct $product): void
    {
        if ($product->store_id !== $store->id) {
            abort(404);
        }
    }

    private function perPage(Request $request): int
    {
        return min(max((int) $request->query('per_page', 10), 1), 100);
    }
}
