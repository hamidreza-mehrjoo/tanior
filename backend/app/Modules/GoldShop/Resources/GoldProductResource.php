<?php

namespace App\Modules\GoldShop\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin \App\Modules\GoldShop\Models\GoldProduct
 */
class GoldProductResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'store_id' => $this->store_id,
            'category_id' => $this->category_id,
            'category' => $this->whenLoaded('category', fn () => $this->category ? [
                'id' => $this->category->id,
                'name' => $this->category->name,
                'slug' => $this->category->slug,
            ] : null),
            'name' => $this->name,
            'slug' => $this->slug,
            'description' => $this->description,
            'product_code' => $this->product_code,
            'weight' => $this->weight,
            'purity' => $this->purity,
            'workmanship_type' => $this->workmanship_type,
            'workmanship_value' => $this->workmanship_value,
            'tax_percent' => $this->tax_percent,
            'sale_profit' => $this->sale_profit,
            'accessories' => $this->accessories,
            'stone_description' => $this->stone_description,
            'is_active' => $this->is_active,
            'is_available' => (bool) $this->is_available,
            'sort_order' => $this->sort_order,
            'images' => GoldProductImageResource::collection($this->whenLoaded('images')),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
            'deleted_at' => $this->deleted_at?->toIso8601String(),
        ];
    }
}
