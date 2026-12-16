<?php

namespace App\Enums;

enum ProjectStatus: string
{
    case Pending = 'pending';
    case Planning = 'planning';
    case Designing = 'designing';
    case Developing = 'developing';
    case Testing = 'testing';
    case ReadyForDelivery = 'ready_for_delivery';
    case Completed = 'completed';
    case Cancelled = 'cancelled';

    public function label(): string
    {
        return match ($this) {
            self::Pending => 'در انتظار شروع',
            self::Planning => 'برنامه‌ریزی',
            self::Designing => 'طراحی',
            self::Developing => 'توسعه',
            self::Testing => 'آزمایش و تست',
            self::ReadyForDelivery => 'آماده تحویل',
            self::Completed => 'تکمیل شده',
            self::Cancelled => 'لغو شده',
        };
    }
}
