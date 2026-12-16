<?php

namespace App\Enums;

enum UserRole: string
{
    case Admin = 'admin';
    case Customer = 'customer';
    // Future staff roles. Permissions are centralized here.
    case Manager = 'manager';
    case SupportStaff = 'support_staff';
    case Developer = 'developer';

    /**
     * @return list<string>
     */
    public function abilities(): array
    {
        return match ($this) {
            self::Admin, self::Manager => [
                'access-admin',
                'manage-customers',
                'manage-requests',
                'manage-projects',
                'manage-stores',
                'manage-gold-shop',
                'manage-settings',
            ],
            self::SupportStaff => ['access-admin', 'manage-customers', 'manage-requests'],
            self::Developer => ['access-admin', 'manage-projects', 'manage-stores', 'manage-gold-shop'],
            self::Customer => [],
        };
    }

    public function allows(string $ability): bool
    {
        return in_array($ability, $this->abilities(), true);
    }
}
