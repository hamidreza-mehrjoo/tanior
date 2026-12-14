<?php

namespace Database\Seeders;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use RuntimeException;

class AdminUserSeeder extends Seeder
{
    /**
     * Create (or update) the initial TANIOR administrator from environment values.
     */
    public function run(): void
    {
        $username = strtolower((string) env('ADMIN_USERNAME', 'admin'));
        $password = (string) env('ADMIN_PASSWORD');

        if (trim($password) === '') {
            throw new RuntimeException('ADMIN_PASSWORD is not set. Set ADMIN_USERNAME and ADMIN_PASSWORD in backend/.env, then run the seeder again.');
        }

        User::updateOrCreate(
            ['username' => $username],
            [
                'first_name' => (string) env('ADMIN_FIRST_NAME', 'مدیر'),
                'last_name' => (string) env('ADMIN_LAST_NAME', 'تانیور'),
                'mobile' => (string) env('ADMIN_MOBILE', '09000000000'),
                'email' => env('ADMIN_EMAIL'),
                'password' => Hash::make($password),
                'role' => UserRole::Admin,
            ],
        );

        $this->command->info("TANIOR administrator ready: {$username}");
    }
}
