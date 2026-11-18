<?php

namespace Database\Factories;

use App\Enums\PlanCode;
use App\Enums\PlanGrantSource;
use App\Models\User;
use App\Models\UserPlanGrant;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<UserPlanGrant>
 */
class UserPlanGrantFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'plan_code' => PlanCode::Pro->value,
            'source' => PlanGrantSource::Admin->value,
            'starts_at' => now('UTC'),
            'expires_at' => now('UTC')->addMonth(),
            'revoked_at' => null,
        ];
    }

    public function indefinite(): static
    {
        return $this->state(fn (): array => ['expires_at' => null]);
    }

    public function expired(): static
    {
        return $this->state(fn (): array => [
            'starts_at' => now('UTC')->subMonths(2),
            'expires_at' => now('UTC')->subMonth(),
        ]);
    }

    public function revoked(): static
    {
        return $this->state(fn (): array => ['revoked_at' => now('UTC')]);
    }

    public function future(): static
    {
        return $this->state(fn (): array => [
            'starts_at' => now('UTC')->addDay(),
            'expires_at' => now('UTC')->addMonth(),
        ]);
    }
}
