<?php

namespace App\Enums;

enum RequestType: string
{
    case WebsiteDesign = 'website_design';
    case WebsiteChanges = 'website_changes';
    case UsernameChange = 'username_change';
    case General = 'general';

    public function label(): string
    {
        return match ($this) {
            self::WebsiteDesign => 'طراحی وب‌سایت',
            self::WebsiteChanges => 'تغییرات در وب‌سایت',
            self::UsernameChange => 'تغییر نام کاربری',
            self::General => 'درخواست کلی',
        };
    }

    /**
     * Only a website design request needs the business fields.
     */
    public function needsWebsiteDetails(): bool
    {
        return $this === self::WebsiteDesign;
    }
}
