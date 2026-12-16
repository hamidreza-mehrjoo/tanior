<?php

namespace App\Enums;

enum InvoiceStatus: string
{
    case Unpaid = 'unpaid';
    case Paid = 'paid';
    case Expired = 'expired';

    public function label(): string
    {
        return match ($this) {
            self::Unpaid => 'پرداخت نشده',
            self::Paid => 'پرداخت شده',
            self::Expired => 'منقضی شده',
        };
    }

    public function actionLabel(): string
    {
        return match ($this) {
            self::Unpaid => 'در انتظار پرداخت',
            self::Paid, self::Expired => 'خاتمه یافته',
        };
    }
}
