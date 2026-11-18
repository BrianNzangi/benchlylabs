<?php

namespace App\Services\Advertising;

use App\Models\Advertisement;
use App\Support\Advertising\AdPlacement;
use Illuminate\Support\Facades\Cache;

final class AdvertisementResolver
{
    public function __construct(
        private readonly AdSettingsService $settings,
        private readonly AwinCreativeSanitizer $sanitizer,
    ) {}

    /**
     * @return array{enabled: bool, provider: string, publisher_id: ?string, consentRequired: bool, adsense: ?array{client: string, testMode: bool}, placements: array<string, array{min_height: int}>, creatives: array<string, array<string, mixed>>}
     */
    public function payload(): array
    {
        $settings = $this->settings->resolved();
        $creatives = [];

        if ($settings['enabled']) {
            foreach (AdPlacement::all() as $placement) {
                $creative = $this->creative($placement);

                if ($creative !== null) {
                    $creatives[$placement] = $creative;
                }
            }
        }

        return [
            'enabled' => $settings['enabled'],
            'provider' => $settings['provider'],
            'publisher_id' => $settings['adsense_client'],
            'consentRequired' => $settings['consent_required'],
            'adsense' => $settings['adsense_client'] !== null ? [
                'client' => $settings['adsense_client'],
                'testMode' => $settings['adsense_test_mode'],
            ] : null,
            'placements' => (array) config('advertising.placements'),
            'creatives' => $creatives,
        ];
    }

    /** @return array<string, mixed>|null */
    public function creative(string $placement): ?array
    {
        $settings = $this->settings->resolved();

        if (! $settings['enabled'] || ! AdPlacement::isValid($placement)) {
            return null;
        }

        $key = 'advertising:placement:'.$placement;
        $cached = Cache::remember($key, now()->addSeconds(max(60, (int) config('advertising.cache_ttl_seconds'))), fn (): array => [
            'creative' => $this->resolve($placement, $settings),
        ]);

        return $cached['creative'];
    }

    /** @return array<string, mixed>|null */
    public function resolve(string $placement, ?array $settings = null): ?array
    {
        $settings ??= $this->settings->resolved();

        if (in_array($settings['provider'], ['managed', 'both'], true)) {
            $ad = Advertisement::query()
                ->active()
                ->where('placement', $placement)
                ->orderByDesc('priority')
                ->orderByDesc('id')
                ->first();

            if ($ad instanceof Advertisement) {
                $creative = $this->managedCreative($ad);

                if ($creative !== null) {
                    return $creative;
                }
            }
        }

        if (in_array($settings['provider'], ['adsense', 'both'], true) && $settings['adsense_client'] !== null) {
            $slot = $settings['adsense_slots'][$placement] ?? null;

            if (is_scalar($slot) && (string) $slot !== '') {
                return [
                    'type' => 'adsense',
                    'client' => $settings['adsense_client'],
                    'slot' => (string) $slot,
                    'testMode' => $settings['adsense_test_mode'],
                ];
            }
        }

        return null;
    }

    public function sourceFor(string $placement): string
    {
        return $this->creative($placement)['type'] ?? 'none';
    }

    public function forget(): void
    {
        foreach (AdPlacement::all() as $placement) {
            Cache::forget('advertising:placement:'.$placement);
        }
    }

    /** @return array<string, mixed>|null */
    private function managedCreative(Advertisement $ad): ?array
    {
        $html = null;

        if ($ad->format === 'html') {
            $html = $ad->creative_html !== null ? $this->sanitizer->sanitizeForRender($ad->creative_html, $ad->clickUrl()) : null;

            if ($html === null) {
                return null;
            }
        }

        return [
            'type' => 'managed',
            'id' => $ad->getKey(),
            'name' => $ad->name,
            'format' => $ad->format,
            'html' => $html,
            'imageUrl' => $ad->image_url,
            'altText' => $ad->alt_text,
            'clickUrl' => $ad->clickUrl(),
            'provider' => $ad->provider,
        ];
    }
}
