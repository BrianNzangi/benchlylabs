<?php

namespace Database\Factories;

use App\Enums\PlanGrantAuditAction;
use App\Models\PlanGrantAudit;
use App\Models\User;
use App\Models\UserPlanGrant;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<PlanGrantAudit>
 */
class PlanGrantAuditFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'user_plan_grant_id' => UserPlanGrant::factory(),
            'target_user_id' => fn (array $attributes): int => UserPlanGrant::query()->findOrFail($attributes['user_plan_grant_id'])->user_id,
            'actor_user_id' => User::factory()->admin(),
            'action' => PlanGrantAuditAction::Created,
            'previous_state' => null,
            'new_state' => ['plan_code' => 'pro', 'source' => 'admin'],
            'reason' => fake()->sentence(),
            'occurred_at' => now('UTC'),
        ];
    }
}
