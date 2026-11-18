<?php

use App\Models\AdSetting;
use App\Models\Advertisement;
use App\Models\User;
use App\Services\Advertising\AdSettingsService;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Support\Facades\Schema;
use Inertia\Testing\AssertableInertia as Assert;

uses(LazilyRefreshDatabase::class);

beforeEach(function () {
    $this->admin = User::factory()->admin()->create();
});

it('resolves managed ads before adsense and exposes click URLs', function () {
    AdSetting::factory()->create([
        'ads_enabled' => true,
        'provider' => 'both',
        'adsense_slots' => ['homepage-inline' => '1234567890'],
    ]);
    $ad = Advertisement::factory()->create(['placement' => 'homepage-inline', 'priority' => 4]);

    $this->get('/')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->where('ads.enabled', true)
        ->where('ads.consentRequired', true)
        ->where('ads.creatives.homepage-inline.type', 'managed')
        ->where('ads.creatives.homepage-inline.id', $ad->id)
        ->where('ads.creatives.homepage-inline.clickUrl', url("/ads/{$ad->id}/click"))
        ->missing('ads.creatives.tool-top'));
});

it('falls back to adsense when no managed ad targets the placement', function () {
    AdSetting::factory()->create([
        'ads_enabled' => true,
        'provider' => 'both',
        'adsense_slots' => ['homepage-inline' => '9876543210'],
        'adsense_test_mode' => true,
    ]);

    $this->get('/')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->where('ads.creatives.homepage-inline.type', 'adsense')
        ->where('ads.creatives.homepage-inline.client', 'ca-pub-1234567890123456')
        ->where('ads.creatives.homepage-inline.slot', '9876543210')
        ->where('ads.creatives.homepage-inline.testMode', true));
});

it('renders nothing when ads are disabled or adsense is unconfigured', function () {
    $settings = AdSetting::factory()->create(['ads_enabled' => false, 'adsense_slots' => ['homepage-inline' => '1234567890']]);
    Advertisement::factory()->create(['placement' => 'homepage-inline']);

    $this->get('/')->assertInertia(fn (Assert $page) => $page->where('ads.enabled', false)->where('ads.creatives', []));

    $settings->update(['ads_enabled' => true, 'provider' => 'adsense', 'adsense_client' => null, 'adsense_slots' => []]);
    app(AdSettingsService::class)->forget();

    $this->get('/')->assertInertia(fn (Assert $page) => $page->where('ads.creatives', []));
});

it('prefers the highest priority in-schedule managed ad', function () {
    AdSetting::factory()->create(['ads_enabled' => true, 'provider' => 'managed']);
    Advertisement::factory()->create(['placement' => 'homepage-inline', 'priority' => 1]);
    $winner = Advertisement::factory()->create(['placement' => 'homepage-inline', 'priority' => 9]);
    Advertisement::factory()->create([
        'placement' => 'homepage-inline',
        'priority' => 50,
        'starts_at' => now()->addDay(),
    ]);

    $this->get('/')->assertInertia(fn (Assert $page) => $page->where('ads.creatives.homepage-inline.id', $winner->id));
});

it('does not resolve expired or inactive managed ads', function () {
    AdSetting::factory()->create(['ads_enabled' => true, 'provider' => 'both', 'adsense_slots' => ['homepage-inline' => '1112223334']]);
    Advertisement::factory()->create(['placement' => 'homepage-inline', 'is_active' => false]);
    Advertisement::factory()->create(['placement' => 'homepage-inline', 'ends_at' => now()->subMinute()]);

    $this->get('/')->assertInertia(fn (Assert $page) => $page->where('ads.creatives.homepage-inline.type', 'adsense'));
});

it('redirects tracked clicks and increments the aggregate counter', function () {
    $ad = Advertisement::factory()->create(['target_url' => 'https://advertiser.example/offer']);

    $this->get("/ads/{$ad->id}/click")->assertRedirect('https://advertiser.example/offer');

    expect($ad->refresh()->clicks)->toBe(1);
});

it('returns 404 for inactive, expired, or targetless click records', function (string $state) {
    $ad = match ($state) {
        'inactive' => Advertisement::factory()->create(['is_active' => false]),
        'scheduled' => Advertisement::factory()->create(['starts_at' => now()->addDay()]),
        'expired' => Advertisement::factory()->create(['ends_at' => now()->subMinute()]),
        'targetless' => Advertisement::factory()->create(['target_url' => null]),
    };

    $this->get("/ads/{$ad->id}/click")->assertNotFound();

    expect($ad->refresh()->clicks)->toBe(0);
})->with(['inactive', 'scheduled', 'expired', 'targetless']);

it('rate limits the click endpoint', function () {
    config(['advertising.click_rate_limit' => 2]);
    $ad = Advertisement::factory()->create();

    $this->get("/ads/{$ad->id}/click")->assertRedirect();
    $this->get("/ads/{$ad->id}/click")->assertRedirect();
    $this->get("/ads/{$ad->id}/click")->assertStatus(429);
});

it('serves ads.txt only when adsense is enabled and configured', function () {
    $this->get('/ads.txt')->assertNotFound();

    AdSetting::factory()->create([
        'ads_enabled' => true,
        'provider' => 'adsense',
        'ads_txt_publisher' => 'pub-1234567890123456',
    ]);
    app(AdSettingsService::class)->forget();

    $this->get('/ads.txt')
        ->assertOk()
        ->assertHeader('Content-Type', 'text/plain; charset=UTF-8')
        ->assertSee('google.com, pub-1234567890123456, DIRECT, f08c47fec0942fa0', false);

    AdSetting::query()->firstOrFail()->update(['ads_enabled' => false]);
    app(AdSettingsService::class)->forget();

    $this->get('/ads.txt')->assertNotFound();
});

it('pins the postgres connection timezone to the application timezone', function () {
    expect(config('app.timezone'))->toBe('UTC')
        ->and(config('database.connections.pgsql.timezone'))->toBe('UTC');
});

it('stores no visitor data on advertisements', function () {
    $columns = Schema::getColumnListing('advertisements');

    expect($columns)
        ->toContain('clicks')
        ->not->toContain('ip_address', 'user_agent', 'visitor_id', 'session_id');
});

it('gates ad rendering on consent and labels managed creatives', function () {
    $slot = file_get_contents(resource_path('js/components/ads/ad-slot.tsx'));
    $consent = file_get_contents(resource_path('js/components/ads/ad-consent.tsx'));
    $footer = file_get_contents(resource_path('js/components/layout/footer.tsx'));

    expect($slot)
        ->toContain('useAdConsent', 'config.consentRequired', 'consent !== \'granted\'', 'Sponsored', 'data-benchly-adsense', 'data-adtest')
        ->and($consent)
        ->toContain('ad_storage', 'ad_user_data', 'ad_personalization')
        ->and($footer)
        ->toContain('Cookie settings', 'openSettings');
});

it('renders the interstitial as a dismissible non-modal card with session dismissal', function () {
    $source = file_get_contents(resource_path('js/components/ads/floating-interstitial.tsx'));

    expect($source)
        ->toContain('useAdConsent', 'role="complementary"', 'aria-label="Close advertisement"', 'sessionStorage', 'setTimeout', 'Escape', 'variant="card"')
        ->not->toContain('role="dialog"', 'aria-modal', 'focus-trap');
});

it('invalidates cached creatives after an admin save', function () {
    AdSetting::factory()->create(['ads_enabled' => true, 'provider' => 'managed']);

    $this->get('/')->assertInertia(fn (Assert $page) => $page->where('ads.creatives', []));

    $this->actingAs($this->admin)->post('/admin/ads', [
        'name' => 'Managed banner',
        'provider' => 'custom',
        'placement' => 'homepage-inline',
        'format' => 'image',
        'target_url' => 'https://advertiser.example/offer',
        'image_url' => 'https://advertiser.example/banner.png',
        'alt_text' => 'Offer',
        'is_active' => true,
        'priority' => 2,
    ])->assertRedirect();

    $this->get('/')->assertInertia(fn (Assert $page) => $page
        ->where('ads.creatives.homepage-inline.type', 'managed')
        ->where('ads.creatives.homepage-inline.imageUrl', 'https://advertiser.example/banner.png'));
});
