<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class WebsiteRequestContact extends Model
{
    protected $fillable = [
        'website_request_id',
        'title',
        'phone_number',
        'sort_order',
    ];

    protected function casts(): array
    {
        return [
            'sort_order' => 'integer',
        ];
    }

    /**
     * @return BelongsTo<WebsiteRequest, $this>
     */
    public function websiteRequest(): BelongsTo
    {
        return $this->belongsTo(WebsiteRequest::class);
    }
}
