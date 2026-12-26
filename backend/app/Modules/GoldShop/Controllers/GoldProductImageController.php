<?php

namespace App\Modules\GoldShop\Controllers;

use App\Models\Store;
use App\Modules\GoldShop\Models\GoldProduct;
use App\Modules\GoldShop\Models\GoldProductImage;
use App\Modules\GoldShop\Requests\StoreGoldProductImageRequest;
use App\Modules\GoldShop\Requests\UpdateGoldProductImageRequest;
use App\Modules\GoldShop\Resources\GoldProductImageResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;

class GoldProductImageController
{
    private const MAX_IMAGES = 5;

    public function store(StoreGoldProductImageRequest $request, Store $store, GoldProduct $product): JsonResponse
    {
        Gate::authorize('gold-shop.access', $store);
        $this->ensureProductOwned($store, $product);

        if ($product->images()->count() >= self::MAX_IMAGES) {
            return response()->json([
                'message' => 'حداکثر ۵ تصویر برای هر محصول مجاز است.',
                'errors' => ['image' => ['حداکثر ۵ تصویر برای هر محصول مجاز است.']],
            ], 422);
        }

        $file = $request->file('image');
        $path = $file->store("gold-shop/{$store->id}/products/{$product->id}", 'public');
        if (! $path) {
            return response()->json(['message' => 'ذخیره تصویر انجام نشد.'], 500);
        }

        $validated = $request->validated();

        $image = DB::transaction(function () use ($store, $product, $path, $validated, $request) {
            $hasPrimary = $product->images()->where('is_primary', true)->exists();
            $isPrimary = $request->boolean('is_primary') || ! $hasPrimary;
            $sortOrder = $validated['sort_order'] ?? (((int) $product->images()->max('sort_order')) + 1);

            if ($isPrimary) {
                $product->images()->update(['is_primary' => false]);
            }

            return GoldProductImage::query()->create([
                'store_id' => $store->id,
                'product_id' => $product->id,
                'image_path' => $path,
                'alt_text' => $validated['alt_text'] ?? null,
                'sort_order' => $sortOrder,
                'is_primary' => $isPrimary,
            ]);
        });

        return response()->json([
            'message' => 'تصویر محصول افزوده شد.',
            'data' => new GoldProductImageResource($image),
        ], 201);
    }

    public function update(UpdateGoldProductImageRequest $request, Store $store, GoldProduct $product, GoldProductImage $image): JsonResponse
    {
        Gate::authorize('gold-shop.access', $store);
        $this->ensureProductOwned($store, $product);
        $this->ensureImageOwned($product, $image);

        $data = $request->validated();

        DB::transaction(function () use ($product, $image, $data, $request): void {
            if ($request->has('is_primary')) {
                if ($request->boolean('is_primary')) {
                    $product->images()->where('id', '!=', $image->id)->update(['is_primary' => false]);
                    $data['is_primary'] = true;
                } elseif ($image->is_primary) {
                    $replacement = $product->images()->where('id', '!=', $image->id)->orderBy('sort_order')->orderBy('id')->first();
                    if ($replacement) {
                        $data['is_primary'] = false;
                        $replacement->update(['is_primary' => true]);
                    } else {
                        $data['is_primary'] = true;
                    }
                }
            }

            $image->update($data);
        });

        return response()->json([
            'message' => 'تصویر محصول به‌روزرسانی شد.',
            'data' => new GoldProductImageResource($image->fresh()),
        ]);
    }

    public function destroy(Store $store, GoldProduct $product, GoldProductImage $image): JsonResponse
    {
        Gate::authorize('gold-shop.access', $store);
        $this->ensureProductOwned($store, $product);
        $this->ensureImageOwned($product, $image);

        DB::transaction(function () use ($product, $image): void {
            $wasPrimary = $image->is_primary;
            $path = $image->image_path;
            $image->delete();

            if ($wasPrimary) {
                $replacement = $product->images()->orderBy('sort_order')->orderBy('id')->first();
                if ($replacement) {
                    $replacement->update(['is_primary' => true]);
                }
            }

            Storage::disk('public')->delete($path);
        });

        return response()->json(['message' => 'تصویر محصول حذف شد.']);
    }

    private function ensureProductOwned(Store $store, GoldProduct $product): void
    {
        if ($product->store_id !== $store->id) {
            abort(404);
        }
    }

    private function ensureImageOwned(GoldProduct $product, GoldProductImage $image): void
    {
        if ($image->product_id !== $product->id || $image->store_id !== $product->store_id) {
            abort(404);
        }
    }
}
