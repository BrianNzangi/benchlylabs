<?php

namespace Database\Factories;

use App\Models\OpenGraphSetting;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<OpenGraphSetting>
 */
class OpenGraphSettingFactory extends Factory
{
    protected $model = OpenGraphSetting::class;

    public function definition(): array
    {
        return [
            'key' => 'homepage',
            'scope' => 'homepage',
            'tool_id' => null,
            'title' => fake()->sentence(4),
            'description' => fake()->sentence(12),
            'image_path' => null,
            'image_alt' => fake()->sentence(5),
            'updated_by_user_id' => null,
        ];
    }

    public function forTool(string $toolId): static
    {
        return $this->state(fn (): array => [
            'key' => 'tool:'.$toolId,
            'scope' => 'tool',
            'tool_id' => $toolId,
        ]);
    }
}
