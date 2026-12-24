<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Append-only audit entry for important request changes.
 */
class WebsiteRequestRevision extends Model
{
    protected $fillable = [
        'website_request_id',
        'user_id',
        'action',
        'changes',
    ];

    protected function casts(): array
    {
        return [
            'changes' => 'array',
        ];
    }

    /**
     * @return BelongsTo<WebsiteRequest, $this>
     */
    public function websiteRequest(): BelongsTo
    {
        return $this->belongsTo(WebsiteRequest::class);
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function actionLabel(): string
    {
        return match ($this->action) {
            'created' => 'ثبت درخواست توسط مشتری',
            'customer_updated' => 'ویرایش توسط مشتری',
            'customer_cancelled' => 'لغو توسط مشتری',
            'admin_updated' => 'ویرایش توسط مدیر',
            'status_changed' => 'تغییر وضعیت',
            'note_added' => 'یادداشت داخلی',
            'account_change' => 'اعمال تغییر حساب',
            'website_created' => 'ساخت وب‌سایت',
            default => $this->action,
        };
    }
}
