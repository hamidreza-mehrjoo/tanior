<?php

namespace App\Modules\GoldShop\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin \App\Modules\GoldShop\Models\GoldShopSetting
 */
class GoldShopSettingResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'store_id' => $this->store_id,
            'shop_display_name' => $this->shop_display_name,
            'currency' => $this->currency,
            'default_purity' => $this->default_purity,
            'show_product_weight' => $this->show_product_weight,
            'show_workmanship' => $this->show_workmanship,
            'show_product_code' => $this->show_product_code,
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
