<?php

namespace Database\Factories;

use App\Models\AiVisibilityCheck;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<AiVisibilityCheck>
 */
class AiVisibilityCheckFactory extends Factory
{
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'engine' => fake()->randomElement((array) config('analytics.ai_visibility_engines')),
            'prompt' => fake()->sentence().'?',
            'checked_on' => now('UTC')->toDateString(),
            'brand_cited' => fake()->boolean(),
            'cited_domains' => [fake()->domainName()],
            'notes' => null,
        ];
    }
}
