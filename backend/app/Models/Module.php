<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

/**
 * Installed platform module. Installation does not assign the module to a store.
 */
class Module extends Model
{
    protected $fillable = [
        'name',
        'slug',
        'version',
        'description',
        'manifest',
        'is_active',
        'installed_at',
        'migration_status',
    ];

    protected function casts(): array
    {
        return [
            'manifest' => 'array',
            'is_active' => 'boolean',
            'installed_at' => 'datetime',
        ];
    }

    /**
     * @return BelongsToMany<Store, $this>
     */
    public function stores(): BelongsToMany
    {
        return $this->belongsToMany(Store::class, 'store_modules')
            ->withPivot(['is_active', 'assigned_at'])
            ->withTimestamps();
    }
}
