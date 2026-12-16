<?php

namespace App\Modules\GoldShop\Controllers;

use App\Models\Store;
use App\Modules\GoldShop\Models\GoldShopSetting;
use App\Modules\GoldShop\Requests\UpdateGoldShopSettingRequest;
use App\Modules\GoldShop\Resources\GoldShopSettingResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Gate;

class GoldShopSettingController
{
    public function show(Store $store): JsonResponse
    {
        Gate::authorize('gold-shop.access', $store);

        $settings = GoldShopSetting::query()->firstOrCreate(
            ['store_id' => $store->id],
            GoldShopSetting::DEFAULTS,
        );

        return response()->json([
            'data' => new GoldShopSettingResource($settings),
        ]);
    }

    public function update(UpdateGoldShopSettingRequest $request, Store $store): JsonResponse
    {
        Gate::authorize('gold-shop.access', $store);

        $settings = GoldShopSetting::query()->firstOrCreate(
            ['store_id' => $store->id],
            GoldShopSetting::DEFAULTS,
        );

        $settings->update($request->validated());

        return response()->json([
            'message' => 'تنظیمات فروشگاه طلا به‌روزرسانی شد.',
            'data' => new GoldShopSettingResource($settings->fresh()),
        ]);
    }
}
