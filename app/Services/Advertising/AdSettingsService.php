<?php

namespace App\Services\Advertising;

use App\Models\AdSetting;
use App\Models\User;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Schema;

final class AdSettingsService
{
    private const CACHE_KEY = 'advertising:settings';

    /**
     * @return array{enabled: bool, provider: string, adsense_client: ?string, adsense_slots: array<string, string>, adsense_test_mode: bool, consent_required: bool, ads_txt_publisher: ?string}
     */
    public function resolved(): array
    {
        return Cache::remember(self::CACHE_KEY, now()->addMinutes(10), function (): array {
            $settings = Schema::hasTable('ad_settings') ? AdSetting::query()->first() : null;
            $publisher = $settings?->adsense_client ?: config('advertising.publisher_id');
            $adsTxt = $settings?->ads_txt_publisher ?: $this->adsTxtFromClient($publisher);

            return [
                'enabled' => $settings?->ads_enabled ?? (bool) config('advertising.enabled'),
                'provider' => $settings?->provider ?: (string) (config('advertising.provider') ?: 'adsense'),
                'adsense_client' => $publisher,
                'adsense_slots' => (array) ($settings?->adsense_slots ?? []),
                'adsense_test_mode' => $settings?->adsense_test_mode ?? (bool) config('advertising.adsense_test_mode'),
                'consent_required' => $settings?->consent_required ?? (bool) config('advertising.consent_required'),
                'ads_txt_publisher' => $adsTxt,
            ];
        });
    }

    /**
     * @param  array{ads_enabled: bool, provider: string, adsense_client: ?string, adsense_slots: array<string, string>, adsense_test_mode: bool, consent_required: bool, ads_txt_publisher: ?string}  $data
     */
    public function update(array $data, ?User $user): AdSetting
    {
        $settings = AdSetting::singleton();
        $settings->fill($data + ['updated_by_user_id' => $user?->getKey()]);
        $settings->save();

        $this->forget();

        return $settings;
    }

    public function forget(): void
    {
        Cache::forget(self::CACHE_KEY);
    }

    public function providerAllows(string $provider): bool
    {
        $active = $this->resolved()['provider'];

        return $active === 'both' || $active === $provider;
    }

    private function adsTxtFromClient(?string $client): ?string
    {
        if ($client === null || $client === '') {
            return null;
        }

        return str_starts_with($client, 'ca-') ? substr($client, 3) : $client;
    }
}
