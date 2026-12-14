<?php

namespace App\Models;

use App\Enums\RequestType;
use App\Enums\WebsiteRequestStatus;
use App\Enums\WebsiteType;
use Database\Factories\WebsiteRequestFactory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class WebsiteRequest extends Model
{
    /** @use HasFactory<WebsiteRequestFactory> */
    use HasFactory;

    protected $fillable = [
        'type',
        'business_name',
        'business_activity',
        'website_type',
        'description',
        'status',
    ];

    /**
     * Administrative notes are never exposed through customer endpoints.
     */
    protected $hidden = [
        'admin_notes',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'type' => RequestType::class,
            'website_type' => WebsiteType::class,
            'status' => WebsiteRequestStatus::class,
        ];
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * @param  Builder<WebsiteRequest>  $query
     */
    public function scopeForUser(Builder $query, User $user): void
    {
        $query->where('user_id', $user->id);
    }

    /**
     * @param  Builder<WebsiteRequest>  $query
     */
    public function scopeWithStatus(Builder $query, string $status): void
    {
        $query->where('status', $status);
    }
}
