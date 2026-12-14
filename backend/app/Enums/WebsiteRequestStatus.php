<?php

namespace App\Enums;

enum WebsiteRequestStatus: string
{
    case Pending = 'pending';
    case Reviewing = 'reviewing';
    case Accepted = 'accepted';
    case Rejected = 'rejected';
    case InProgress = 'in_progress';
    case Completed = 'completed';

    public function label(): string
    {
        return match ($this) {
            self::Pending => 'در انتظار بررسی',
            self::Reviewing => 'در حال بررسی',
            self::Accepted => 'پذیرفته شده',
            self::Rejected => 'رد شده',
            self::InProgress => 'در حال انجام',
            self::Completed => 'تکمیل شده',
        };
    }
}
