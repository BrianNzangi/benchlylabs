<?php

namespace Database\Factories;

use App\Models\AdSetting;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<AdSetting>
 */
class AdSettingFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'ads_enabled' => true,
            'provider' => 'adsense',
            'adsense_client' => 'ca-pub-1234567890123456',
            'adsense_slots' => ['homepage-inline' => '1234567890'],
            'adsense_test_mode' => false,
            'consent_required' => true,
            'ads_txt_publisher' => 'pub-1234567890123456',
        ];
    }
}
