<?php

namespace App\Models;

use App\Enums\RequestType;
use App\Enums\WebsiteRequestStatus;
use Database\Factories\WebsiteRequestFactory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class WebsiteRequest extends Model
{
    /** @use HasFactory<WebsiteRequestFactory> */
    use HasFactory;

    protected $fillable = [
        'type',
        'site_title',
        'business_name',
        'business_activity',
        'business_address',
        'description',
        'status',
        'reviewed_by',
        'reviewed_at',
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
            'status' => WebsiteRequestStatus::class,
            'reviewed_at' => 'datetime',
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
     * @return BelongsTo<User, $this>
     */
    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }

    /**
     * @return HasMany<WebsiteRequestContact, $this>
     */
    public function contacts(): HasMany
    {
        return $this->hasMany(WebsiteRequestContact::class)->orderBy('sort_order')->orderBy('id');
    }

    /**
     * @return \Illuminate\Database\Eloquent\Relations\HasOne<Store, $this>
     */
    public function store(): \Illuminate\Database\Eloquent\Relations\HasOne
    {
        return $this->hasOne(Store::class, 'website_request_id');
    }

    /**
     * @return HasMany<WebsiteRequestRevision, $this>
     */
    public function revisions(): HasMany
    {
        return $this->hasMany(WebsiteRequestRevision::class)->latest('id');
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
