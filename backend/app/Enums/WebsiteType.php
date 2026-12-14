<?php

namespace App\Enums;

enum WebsiteType: string
{
    case Corporate = 'corporate';
    case Ecommerce = 'ecommerce';
    case RealEstate = 'real_estate';
    case Service = 'service';
    case Personal = 'personal';
    case Other = 'other';

    public function label(): string
    {
        return match ($this) {
            self::Corporate => 'وب‌سایت شرکتی',
            self::Ecommerce => 'وب‌سایت فروشگاهی',
            self::RealEstate => 'وب‌سایت املاک',
            self::Service => 'وب‌سایت خدماتی',
            self::Personal => 'وب‌سایت شخصی / نمونه‌کار',
            self::Other => 'سایر / هنوز مشخص نیست',
        };
    }
}
