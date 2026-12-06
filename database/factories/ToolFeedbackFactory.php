<?php

namespace Database\Factories;

use App\Models\ToolFeedback;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ToolFeedback>
 */
class ToolFeedbackFactory extends Factory
{
    protected $model = ToolFeedback::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'tool' => 'compress-pdf',
            'rating' => fake()->numberBetween(ToolFeedback::RATING_MIN, ToolFeedback::RATING_MAX),
            'comment' => fake()->optional()->sentence(),
        ];
    }
}
