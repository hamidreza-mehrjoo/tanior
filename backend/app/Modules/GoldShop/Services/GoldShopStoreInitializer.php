<?php

namespace App\Modules\GoldShop\Services;

use App\Contracts\StoreModuleInitializer;
use App\Models\Store;
use App\Modules\GoldShop\Models\GoldShopSetting;

class GoldShopStoreInitializer implements StoreModuleInitializer
{
    public function initializeStore(Store $store): void
    {
        // Never reset existing settings during reassignment or reactivation.
        GoldShopSetting::query()->firstOrCreate(
            ['store_id' => $store->id],
            GoldShopSetting::DEFAULTS,
        );
    }
}
