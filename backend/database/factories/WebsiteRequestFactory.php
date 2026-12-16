<?php

namespace Database\Factories;

use App\Enums\RequestType;
use App\Enums\WebsiteRequestStatus;
use App\Enums\WebsiteType;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<\App\Models\WebsiteRequest>
 */
class WebsiteRequestFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'type' => RequestType::WebsiteDesign,
            'site_title' => fake()->company(),
            'business_name' => fake()->company(),
            'business_activity' => fake()->randomElement(['فروش پوشاک', 'مشاور املاک', 'کافه و رستوران', 'خدمات ساختمانی']),
            'business_address' => fake()->address(),
            'website_type' => fake()->randomElement(WebsiteType::cases()),
            'description' => fake()->optional()->sentence(12),
            'status' => WebsiteRequestStatus::PendingReview,
            'admin_notes' => null,
        ];
    }
}
