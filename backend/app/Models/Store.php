<?php

namespace App\Models;

use App\Enums\StoreStatus;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;

/**
 * A Store is an actual customer website.
 */
class Store extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'customer_id',
        'website_request_id',
        'name',
        'slug',
        'status',
        'primary_domain',
        'configuration',
    ];

    protected static function booted(): void
    {
        static::creating(function (Store $store) {
            if (! is_string($store->uuid) || $store->uuid === '') {
                $store->uuid = (string) Str::uuid();
            }
        });
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'status' => StoreStatus::class,
            'configuration' => 'array',
        ];
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function customer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'customer_id');
    }

    /**
     * @return BelongsTo<WebsiteRequest, $this>
     */
    public function websiteRequest(): BelongsTo
    {
        return $this->belongsTo(WebsiteRequest::class, 'website_request_id');
    }

    /**
     * @return HasMany<StoreDomain, $this>
     */
    public function domains(): HasMany
    {
        return $this->hasMany(StoreDomain::class);
    }

    /**
     * @return BelongsToMany<Module, $this>
     */
    public function modules(): BelongsToMany
    {
        return $this->belongsToMany(Module::class, 'store_modules')
            ->withPivot(['is_active', 'assigned_at'])
            ->withTimestamps();
    }

    /**
     * @param  Builder<Store>  $query
     */
    public function scopeForCustomer(Builder $query, User $customer): void
    {
        $query->where('customer_id', $customer->id);
    }
}
