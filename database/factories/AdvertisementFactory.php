<?php

namespace Database\Factories;

use App\Models\Advertisement;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Advertisement>
 */
class AdvertisementFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'name' => fake()->words(3, true),
            'provider' => 'custom',
            'placement' => 'homepage-inline',
            'format' => 'image',
            'image_url' => 'https://example.com/advert.png',
            'target_url' => 'https://example.com/offer',
            'alt_text' => 'Sponsored offer',
            'is_active' => true,
            'priority' => 0,
        ];
    }
}
