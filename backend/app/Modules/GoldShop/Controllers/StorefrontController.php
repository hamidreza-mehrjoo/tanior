<?php

namespace App\Modules\GoldShop\Controllers;

use App\Enums\StoreStatus;
use App\Models\Store;
use App\Services\GoldPriceService;
use App\Modules\GoldShop\Models\GoldCategory;
use App\Modules\GoldShop\Models\GoldProduct;
use App\Modules\GoldShop\Models\GoldShopSetting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Public read-only showcase of one Store's GoldShop.
 * Only active Stores with an active GoldShop assignment expose data, and only
 * active categories/products are returned. Weight, workmanship and product code
 * follow the Store's public visibility settings.
 */
class StorefrontController
{
    public function show(Store $store, GoldPriceService $prices): JsonResponse
    {
        $this->ensureVisible($store);

        $settings = $this->settingsFor($store);

        $categories = GoldCategory::query()
            ->forStore($store->id)
            ->where('is_active', true)
            ->withCount(['products' => fn ($query) => $query->where('is_active', true)])
            ->orderBy('sort_order')
            ->orderBy('name')
            ->get();

        $products = GoldProduct::query()
            ->forStore($store->id)
            ->where('is_active', true)
            ->with(['category', 'images'])
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        return response()->json([
            'data' => [
                'store' => $this->storeData($store),
                'shop' => $this->shopData($settings),
                'categories' => $categories->map(fn (GoldCategory $category) => [
                    'id' => $category->id,
                    'parent_id' => $category->parent_id,
                    'name' => $category->name,
                    'slug' => $category->slug,
                    'description' => $category->description,
                    'products_count' => (int) $category->products_count,
                ])->all(),
                'products' => $products
                    ->map(fn (GoldProduct $product) => $this->productData($product, $settings, $prices))
                    ->all(),
            ],
        ]);
    }

    public function product(Store $store, string $product, GoldPriceService $prices): JsonResponse
    {
        $this->ensureVisible($store);

        $model = GoldProduct::query()
            ->forStore($store->id)
            ->where('is_active', true)
            ->where('slug', $product)
            ->with(['category', 'images'])
            ->firstOrFail();

        $settings = $this->settingsFor($store);

        return response()->json([
            'data' => [
                'store' => $this->storeData($store),
                'shop' => $this->shopData($settings),
                'product' => $this->productData($model, $settings, $prices),
            ],
        ]);
    }

    private function ensureVisible(Store $store): void
    {
        if ($store->status !== StoreStatus::Active) {
            abort(404);
        }

        $assigned = $store->modules()
            ->where('modules.slug', 'gold-shop')
            ->where('modules.is_active', true)
            ->wherePivot('is_active', true)
            ->exists();

        if (! $assigned) {
            abort(404);
        }
    }

    private function settingsFor(Store $store): GoldShopSetting
    {
        return GoldShopSetting::query()->firstOrCreate(
            ['store_id' => $store->id],
            GoldShopSetting::DEFAULTS,
        );
    }

    /**
     * @return array<string, string>
     */
    private function storeData(Store $store): array
    {
        return [
            'name' => $store->name,
            'slug' => $store->slug,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function shopData(GoldShopSetting $settings): array
    {
        return [
            'display_name' => $settings->shop_display_name,
            'currency' => $settings->currency,
            'default_purity' => $settings->default_purity,
            'show_product_weight' => (bool) $settings->show_product_weight,
            'show_workmanship' => (bool) $settings->show_workmanship,
            'show_product_code' => (bool) $settings->show_product_code,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function productData(GoldProduct $product, GoldShopSetting $settings, GoldPriceService $prices): array
    {
        $category = $product->category && $product->category->is_active ? $product->category : null;

        $data = [
            'id' => $product->id,
            'category_id' => $product->category_id,
            'category' => $category ? [
                'id' => $category->id,
                'name' => $category->name,
                'slug' => $category->slug,
            ] : null,
            'name' => $product->name,
            'slug' => $product->slug,
            'description' => $product->description,
            'purity' => $product->purity,
            'is_available' => (bool) $product->is_available,
            'final_price' => $prices->productPrice($product),
            'stone_description' => $product->stone_description,
            'images' => $product->images->map(fn ($image) => [
                'id' => $image->id,
                'url' => $image->image_path ? url('/storage/'.ltrim($image->image_path, '/')) : null,
                'alt_text' => $image->alt_text,
                'is_primary' => (bool) $image->is_primary,
            ])->all(),
        ];

        if ($settings->show_product_code && $product->product_code !== null) {
            $data['product_code'] = $product->product_code;
        }

        if ($settings->show_product_weight) {
            $data['weight'] = $product->weight;
        }

        if ($settings->show_workmanship) {
            $data['workmanship_type'] = $product->workmanship_type;
            $data['workmanship_value'] = $product->workmanship_value;
        }

        return $data;
    }
}
