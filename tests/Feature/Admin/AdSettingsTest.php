<?php

use App\Models\AdSetting;
use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(LazilyRefreshDatabase::class);

beforeEach(function () {
    $this->admin = User::factory()->admin()->create();
});

it('protects ad settings from guests and non-administrators', function () {
    $this->get('/admin/ads/settings')->assertRedirect(route('admin.login'));
    $this->put('/admin/ads/settings', [])->assertRedirect(route('admin.login'));

    $this->actingAs(User::factory()->create())->get('/admin/ads/settings')->assertForbidden();
    $this->actingAs(User::factory()->create())->put('/admin/ads/settings', [])->assertForbidden();
});

it('renders resolved settings, placements, and the live source indicator', function () {
    $this->actingAs($this->admin)->get('/admin/ads/settings')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('admin/ads/settings')
        ->where('settings.ads_enabled', false)
        ->where('settings.provider', 'adsense')
        ->where('settings.consent_required', true)
        ->has('placements', 9)
        ->where('placements.0.id', 'homepage-inline')
        ->has('sources', 9)
        ->where('sources.homepage-inline', 'none')
        ->where('sources.category-inline', 'none'));
});

it('validates the adsense client id, slot ids, and required slots', function () {
    $payload = fn (array $overrides = []): array => [
        'ads_enabled' => true,
        'provider' => 'adsense',
        'adsense_client' => 'ca-pub-1234567890123456',
        'adsense_slots' => ['homepage-inline' => '1234567890'],
        'adsense_test_mode' => false,
        'consent_required' => true,
        'ads_txt_publisher' => 'pub-1234567890123456',
        ...$overrides,
    ];

    $this->actingAs($this->admin)->from('/admin/ads/settings')->put('/admin/ads/settings', $payload(['adsense_client' => 'pub-123']))
        ->assertSessionHasErrors('adsense_client');

    $this->actingAs($this->admin)->from('/admin/ads/settings')->put('/admin/ads/settings', $payload(['adsense_slots' => ['homepage-inline' => 'abc']]))
        ->assertSessionHasErrors('adsense_slots.homepage-inline');

    $this->actingAs($this->admin)->from('/admin/ads/settings')->put('/admin/ads/settings', $payload(['adsense_slots' => []]))
        ->assertSessionHasErrors('adsense_slots');

    $this->actingAs($this->admin)->from('/admin/ads/settings')->put('/admin/ads/settings', $payload(['adsense_slots' => ['not-a-placement' => '123']]))
        ->assertSessionHasErrors('adsense_slots');

    expect(AdSetting::query()->count())->toBe(0);
});

it('keeps stored adsense values when switching to managed only', function () {
    AdSetting::factory()->create([
        'ads_enabled' => true,
        'provider' => 'adsense',
        'adsense_client' => 'ca-pub-1234567890123456',
        'adsense_slots' => ['homepage-inline' => '1234567890'],
        'adsense_test_mode' => true,
        'ads_txt_publisher' => 'pub-1234567890123456',
    ]);

    $this->actingAs($this->admin)->put('/admin/ads/settings', [
        'ads_enabled' => true,
        'provider' => 'managed',
        'adsense_client' => 'not-a-client',
        'adsense_slots' => ['homepage-inline' => 'abc'],
        'adsense_test_mode' => false,
        'consent_required' => true,
        'ads_txt_publisher' => 'not-a-publisher',
    ])->assertSessionHasNoErrors()->assertRedirect();

    $settings = AdSetting::query()->firstOrFail();

    expect($settings->provider)->toBe('managed')
        ->and($settings->adsense_client)->toBe('ca-pub-1234567890123456')
        ->and($settings->adsense_slots)->toBe(['homepage-inline' => '1234567890'])
        ->and($settings->adsense_test_mode)->toBeTrue()
        ->and($settings->ads_txt_publisher)->toBe('pub-1234567890123456');
});

it('orders the settings screen as delivery, adsense, then placements', function () {
    $source = file_get_contents(resource_path('js/pages/admin/ads/settings.tsx'));

    expect($source)
        ->toContain('title="Delivery"', 'title="AdSense"', 'title="Resolved placements"', 'adsenseEnabled ?', 'Your existing AdSense values are kept')
        ->and(strpos($source, 'delivery-heading'))->toBeLessThan(strpos($source, 'adsense-heading'))
        ->and(strpos($source, 'adsense-heading'))->toBeLessThan(strpos($source, 'placements-heading'));
});

it('persists settings and invalidates the resolved cache without a config rebuild', function () {
    $this->get('/')->assertInertia(fn (Assert $page) => $page->where('ads.enabled', false)->where('ads.creatives', []));

    $this->actingAs($this->admin)->put('/admin/ads/settings', [
        'ads_enabled' => true,
        'provider' => 'adsense',
        'adsense_client' => 'ca-pub-1234567890123456',
        'adsense_slots' => ['homepage-inline' => '1234567890'],
        'adsense_test_mode' => true,
        'consent_required' => true,
        'ads_txt_publisher' => 'pub-1234567890123456',
    ])->assertRedirect();

    $settings = AdSetting::query()->firstOrFail();

    expect($settings->ads_enabled)->toBeTrue()
        ->and($settings->provider)->toBe('adsense')
        ->and($settings->adsense_slots)->toBe(['homepage-inline' => '1234567890'])
        ->and($settings->updated_by_user_id)->toBe($this->admin->id);

    $this->get('/')->assertInertia(fn (Assert $page) => $page
        ->where('ads.enabled', true)
        ->where('ads.adsense.client', 'ca-pub-1234567890123456')
        ->where('ads.adsense.testMode', true)
        ->where('ads.creatives.homepage-inline.type', 'adsense')
        ->where('ads.creatives.homepage-inline.slot', '1234567890'));

    $this->actingAs($this->admin)->put('/admin/ads/settings', [
        'ads_enabled' => false,
        'provider' => 'adsense',
        'adsense_client' => 'ca-pub-1234567890123456',
        'adsense_slots' => ['homepage-inline' => '1234567890'],
        'adsense_test_mode' => false,
        'consent_required' => true,
        'ads_txt_publisher' => 'pub-1234567890123456',
    ]);

    $this->get('/')->assertInertia(fn (Assert $page) => $page->where('ads.enabled', false)->where('ads.creatives', []));
});
