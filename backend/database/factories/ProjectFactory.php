<?php

namespace Database\Factories;

use App\Enums\ProjectStatus;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<\App\Models\Project>
 */
class ProjectFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'website_request_id' => null,
            'title' => fake()->sentence(3),
            'description' => fake()->optional()->sentence(10),
            'status' => ProjectStatus::Pending,
        ];
    }
}
