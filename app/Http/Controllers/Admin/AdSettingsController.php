<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateAdSettingsRequest;
use App\Models\AdSetting;
use App\Services\Advertising\AdSettingsService;
use App\Services\Advertising\AdvertisementResolver;
use App\Support\Advertising\AdPlacement;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

final class AdSettingsController extends Controller
{
    public function __construct(
        private readonly AdSettingsService $settings,
        private readonly AdvertisementResolver $resolver,
    ) {}

    public function edit(Request $request): Response
    {
        $resolved = $this->settings->resolved();
        $stored = AdSetting::query()->first();
        $placements = AdPlacement::all();

        return Inertia::render('admin/ads/settings', [
            'admin' => $request->user(),
            'settings' => [
                'ads_enabled' => $resolved['enabled'],
                'provider' => $resolved['provider'],
                'adsense_client' => $resolved['adsense_client'],
                'adsense_slots' => collect($placements)
                    ->mapWithKeys(fn (string $placement): array => [$placement => (string) ($resolved['adsense_slots'][$placement] ?? '')])
                    ->all(),
                'adsense_test_mode' => $resolved['adsense_test_mode'],
                'consent_required' => $resolved['consent_required'],
                'ads_txt_publisher' => $resolved['ads_txt_publisher'],
                'updated_at' => $stored?->updated_at?->toIso8601String(),
            ],
            'placements' => collect($placements)
                ->map(fn (string $placement): array => [
                    'id' => $placement,
                    'label' => AdPlacement::labels()[$placement],
                    'min_height' => AdPlacement::heights()[$placement],
                ])
                ->values()
                ->all(),
            'sources' => collect($placements)
                ->mapWithKeys(fn (string $placement): array => [$placement => $this->resolver->sourceFor($placement)])
                ->all(),
        ]);
    }

    public function update(UpdateAdSettingsRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $stored = AdSetting::query()->first();
        $managedOnly = $data['provider'] === 'managed';
        $keepStoredAdsense = $managedOnly && $stored instanceof AdSetting;

        $slots = $keepStoredAdsense
            ? (array) ($stored->adsense_slots ?? [])
            : collect((array) ($data['adsense_slots'] ?? []))
                ->map(fn (mixed $slot): string => trim((string) $slot))
                ->filter(fn (string $slot): bool => $slot !== '')
                ->all();

        $this->settings->update([
            'ads_enabled' => (bool) $data['ads_enabled'],
            'provider' => $data['provider'],
            'adsense_client' => $keepStoredAdsense ? $stored->adsense_client : $data['adsense_client'],
            'adsense_slots' => $slots,
            'adsense_test_mode' => $keepStoredAdsense ? $stored->adsense_test_mode : (bool) $data['adsense_test_mode'],
            'consent_required' => (bool) $data['consent_required'],
            'ads_txt_publisher' => $keepStoredAdsense ? $stored->ads_txt_publisher : $data['ads_txt_publisher'],
        ], $request->user());

        $this->resolver->forget();

        return back()->with('status', 'Ad settings saved.');
    }
}
