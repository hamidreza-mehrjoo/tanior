<?php

namespace App\Enums;

/**
 * Status of a website request. This is separate from ProjectStatus.
 */
enum WebsiteRequestStatus: string
{
    case PendingReview = 'pending_review';
    case UnderReview = 'under_review';
    case Reviewed = 'reviewed';
    case Approved = 'approved';
    case Rejected = 'rejected';
    case Cancelled = 'cancelled';

    public function label(): string
    {
        return match ($this) {
            self::PendingReview => 'در انتظار بررسی',
            self::UnderReview => 'در حال بررسی',
            self::Reviewed => 'بررسی شده',
            self::Approved => 'تأیید شده',
            self::Rejected => 'رد شده',
            self::Cancelled => 'لغو شده',
        };
    }

    /**
     * Customers may edit their request only while it is not yet decided.
     */
    public function isEditableByCustomer(): bool
    {
        return in_array($this, [self::PendingReview, self::UnderReview, self::Reviewed], true);
    }

    /**
     * Customers may cancel their request before it is approved or rejected.
     */
    public function isCancellableByCustomer(): bool
    {
        return in_array($this, [self::PendingReview, self::UnderReview, self::Reviewed], true);
    }

    public function isFinal(): bool
    {
        return in_array($this, [self::Approved, self::Rejected, self::Cancelled], true);
    }
}
