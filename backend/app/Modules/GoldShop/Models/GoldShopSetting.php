<?php

namespace App\Modules\GoldShop\Models;

use App\Models\Store;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class GoldShopSetting extends Model
{
    public const DEFAULTS = [
        'shop_display_name' => null,
        'currency' => 'IRT',
        'default_purity' => null,
        'show_product_weight' => true,
        'show_workmanship' => true,
        'show_product_code' => true,
    ];

    protected $fillable = [
        'store_id',
        'shop_display_name',
        'currency',
        'default_purity',
        'show_product_weight',
        'show_workmanship',
        'show_product_code',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'default_purity' => 'integer',
            'show_product_weight' => 'boolean',
            'show_workmanship' => 'boolean',
            'show_product_code' => 'boolean',
        ];
    }

    public function store(): BelongsTo
    {
        return $this->belongsTo(Store::class);
    }
}
