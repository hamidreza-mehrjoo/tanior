<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\StoreStatus;
use App\Http\Controllers\Controller;
use App\Models\Store;
use App\Services\GoldPriceService;
use App\Modules\GoldShop\Models\GoldCategory;
use App\Modules\GoldShop\Models\GoldProduct;
use App\Modules\GoldShop\Models\GoldShopSetting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Public information for one customer website. Data is read from the
 * database on every request, so edits appear on the site immediately.
 */
class PublicSiteController extends Controller
{
    /**
     * Public information by website address (slug). Used by the platform
     * renderer and preview. Only public business fields are returned.
     */
    public function show(Store $store, GoldPriceService $prices): JsonResponse
    {
        if ($store->status !== StoreStatus::Active) {
            abort(404);
        }

        $data = $this->payload($store, $prices);
        $data['gold_prices'] = $prices->latest();

        return response()->json(['data' => $data])
            ->header('Cache-Control', 'no-store');
    }

    /**
     * Returns the slug of the active store that owns a registered custom
     * domain (store_domains). Used by the Next.js middleware only.
     */
    public function resolveDomain(Request $request): JsonResponse
    {
        $raw = $request->query('domain');
        $domain = is_string($raw) ? strtolower(rtrim(trim($raw), '.')) : '';

        if ($domain === ''
            || strlen($domain) > 255
            || preg_match('/^(?=.{4,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/', $domain) !== 1) {
            abort(404);
        }

        $slug = Store::query()
            ->where('status', StoreStatus::Active)
            ->whereHas('domains', fn ($query) => $query->where('domain', $domain))
            ->value('slug');

        if (! is_string($slug) || $slug === '') {
            abort(404);
        }

        return response()->json(['data' => ['slug' => $slug]])
            ->header('Cache-Control', 'no-store')
            ->header('X-Robots-Tag', 'noindex');
    }

    /**
     * @return array<string, mixed>
     */
    private function payload(Store $store, GoldPriceService $prices): array
    {
        $store->loadMissing(['websiteRequest.contacts']);
        $websiteRequest = $store->websiteRequest;
        $configuration = is_array($store->configuration) ? $store->configuration : [];

        if ($websiteRequest) {
            $businessName = $websiteRequest->business_name;
            $businessActivity = $websiteRequest->business_activity;
            $businessAddress = $websiteRequest->business_address;
            $description = $websiteRequest->description;
            $contacts = $websiteRequest->contacts
                ->map(fn ($contact) => [
                    'title' => (string) ($contact->title ?? ''),
                    'phone_number' => (string) ($contact->phone_number ?? ''),
                ])
                ->all();
        } else {
            $businessName = $configuration['business_name'] ?? null;
            $businessActivity = $configuration['business_activity'] ?? null;
            $businessAddress = $configuration['business_address'] ?? null;
            $description = $configuration['description'] ?? null;
            $rawContacts = is_array($configuration['contacts'] ?? null) ? $configuration['contacts'] : [];
            $contacts = array_values(array_map(
                fn ($contact) => [
                    'title' => (string) ($contact['title'] ?? ''),
                    'phone_number' => (string) ($contact['phone_number'] ?? ''),
                ],
                array_filter(
                    $rawContacts,
                    fn ($contact) => is_array($contact) && ! empty($contact['phone_number']),
                ),
            ));
        }

        $rawImage = $configuration['store_image'] ?? null;
        $storeImage = is_string($rawImage) && trim($rawImage) !== '' ? trim($rawImage) : null;
        $rawMap = $configuration['map_url'] ?? null;
        $mapUrl = is_string($rawMap) && trim($rawMap) !== '' ? trim($rawMap) : null;
        $rawEmbed = $configuration['map_embed_url'] ?? null;
        $mapEmbedUrl = is_string($rawEmbed) && trim($rawEmbed) !== '' ? trim($rawEmbed) : null;
        $shop = $this->goldShopPayload($store, $prices);

        return [
            'store' => [
                'name' => $store->name,
                'slug' => $store->slug,
            ],
            'business_name' => $businessName ?: $store->name,
            'business_activity' => $businessActivity,
            'business_address' => $businessAddress,
            'description' => $description,
            'contacts' => $contacts,
            'store_image' => $storeImage,
            'map_url' => $mapUrl,
            'map_embed_url' => $mapEmbedUrl,
            'shop' => $shop['shop'],
            'categories' => $shop['categories'],
            'products' => $shop['products'],
        ];
    }

    /**
     * Public GoldShop data for the customer website. Products and categories
     * follow the same visibility rules as the public storefront, and only
     * active products of an active GoldShop module are returned.
     *
     * @return array{shop: array<string, mixed>|null, categories: array<int, array<string, mixed>>, products: array<int, array<string, mixed>>}
     */
    private function goldShopPayload(Store $store, GoldPriceService $prices): array
    {
        $assigned = $store->modules()
            ->where('modules.slug', 'gold-shop')
            ->where('modules.is_active', true)
            ->wherePivot('is_active', true)
            ->exists();

        if (! $assigned) {
            return ['shop' => null, 'categories' => [], 'products' => []];
        }

        $settings = GoldShopSetting::query()->firstOrCreate(
            ['store_id' => $store->id],
            GoldShopSetting::DEFAULTS,
        );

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

        return [
            'shop' => [
                'display_name' => $settings->shop_display_name,
                'currency' => $settings->currency,
                'default_purity' => $settings->default_purity,
                'show_product_weight' => (bool) $settings->show_product_weight,
                'show_workmanship' => (bool) $settings->show_workmanship,
                'show_product_code' => (bool) $settings->show_product_code,
            ],
            'categories' => $categories->map(fn (GoldCategory $category) => [
                'id' => $category->id,
                'parent_id' => $category->parent_id,
                'name' => $category->name,
                'slug' => $category->slug,
                'description' => $category->description,
                'products_count' => (int) $category->products_count,
            ])->all(),
            'products' => $products
                ->map(fn (GoldProduct $product) => $this->goldProductData($product, $settings, $prices))
                ->all(),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function goldProductData(GoldProduct $product, GoldShopSetting $settings, GoldPriceService $prices): array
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
