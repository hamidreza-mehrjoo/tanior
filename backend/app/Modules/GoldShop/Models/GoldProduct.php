<?php

namespace App\Modules\GoldShop\Models;

use App\Models\Store;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class GoldProduct extends Model
{
    use SoftDeletes;

    public const WORKMANSHIP_PERCENTAGE = 'percentage';

    public const WORKMANSHIP_PER_GRAM = 'per_gram';

    public const WORKMANSHIP_FIXED = 'fixed';

    public const WORKMANSHIP_TYPES = [
        self::WORKMANSHIP_PERCENTAGE,
        self::WORKMANSHIP_PER_GRAM,
        self::WORKMANSHIP_FIXED,
    ];

    protected $fillable = [
        'store_id',
        'category_id',
        'name',
        'slug',
        'description',
        'product_code',
        'weight',
        'purity',
        'workmanship_type',
        'workmanship_value',
        'tax_percent',
        'sale_profit',
        'accessories',
        'stone_description',
        'is_active',
        'is_available',
        'sort_order',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'weight' => 'decimal:3',
            'purity' => 'integer',
            'workmanship_value' => 'decimal:3',
            'tax_percent' => 'decimal:2',
            'sale_profit' => 'decimal:2',
            'accessories' => 'decimal:2',
            'is_active' => 'boolean',
            'is_available' => 'boolean',
            'sort_order' => 'integer',
            'category_id' => 'integer',
        ];
    }

    public function store(): BelongsTo
    {
        return $this->belongsTo(Store::class);
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(GoldCategory::class, 'category_id');
    }

    public function images(): HasMany
    {
        return $this->hasMany(GoldProductImage::class, 'product_id')->orderBy('sort_order')->orderBy('id');
    }

    /**
     * @param  Builder<GoldProduct>  $query
     */
    public function scopeForStore(Builder $query, int $storeId): void
    {
        $query->where('store_id', $storeId);
    }
}
