<?php

namespace App\Modules\GoldShop\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin \App\Modules\GoldShop\Models\GoldProductImage
 */
class GoldProductImageResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'store_id' => $this->store_id,
            'product_id' => $this->product_id,
            'media_id' => $this->media_id,
            'image_path' => $this->image_path,
            'url' => $this->image_path ? url('/storage/'.ltrim($this->image_path, '/')) : null,
            'alt_text' => $this->alt_text,
            'sort_order' => $this->sort_order,
            'is_primary' => $this->is_primary,
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
