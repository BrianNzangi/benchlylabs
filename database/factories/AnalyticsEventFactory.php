<?php

namespace Database\Factories;

use App\Models\AnalyticsEvent;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<AnalyticsEvent>
 */
class AnalyticsEventFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'event_type' => 'server_operation',
            'tool_key' => 'merge-pdf',
            'category_key' => 'pdf',
            'outcome' => 'succeeded',
            'started_at' => now()->subSecond(),
            'completed_at' => now(),
            'duration_ms' => 1000,
            'downloaded_at' => null,
        ];
    }

    public function failed(): static
    {
        return $this->state(fn (): array => ['outcome' => 'failed']);
    }

    public function processing(): static
    {
        return $this->state(fn (): array => ['outcome' => 'processing', 'completed_at' => null, 'duration_ms' => null]);
    }
}
