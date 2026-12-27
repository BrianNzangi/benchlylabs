<?php

use App\Models\Advertisement;
use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

uses(LazilyRefreshDatabase::class);

beforeEach(function () {
    Storage::fake('ads');
    $this->admin = User::factory()->admin()->create();
});

function imageAdPayload(array $overrides = []): array
{
    return [
        'name' => 'Autumn banner',
        'provider' => 'custom',
        'placement' => 'category-inline',
        'format' => 'image',
        'target_url' => 'https://advertiser.example/offer',
        'image' => UploadedFile::fake()->image('banner.png', 728, 90),
        'alt_text' => 'Autumn sale',
        'is_active' => true,
        'priority' => 5,
        ...$overrides,
    ];
}

it('protects every advertisement management route', function () {
    $ad = Advertisement::factory()->create();

    $this->get('/admin/ads')->assertRedirect(route('admin.login'));
    $this->get('/admin/ads/create')->assertRedirect(route('admin.login'));
    $this->post('/admin/ads', [])->assertRedirect(route('admin.login'));
    $this->get("/admin/ads/{$ad->id}/edit")->assertRedirect(route('admin.login'));
    $this->put("/admin/ads/{$ad->id}", [])->assertRedirect(route('admin.login'));
    $this->post("/admin/ads/{$ad->id}/toggle")->assertRedirect(route('admin.login'));
    $this->delete("/admin/ads/{$ad->id}")->assertRedirect(route('admin.login'));

    $member = User::factory()->create();

    $this->actingAs($member)->get('/admin/ads')->assertForbidden();
    $this->actingAs($member)->post('/admin/ads', [])->assertForbidden();
    $this->actingAs($member)->delete("/admin/ads/{$ad->id}")->assertForbidden();
});

it('lists and filters advertisements with click counts', function () {
    $kept = Advertisement::factory()->create(['placement' => 'category-inline', 'provider' => 'awin', 'clicks' => 17]);
    Advertisement::factory()->create(['placement' => 'tool-top', 'provider' => 'custom']);

    $this->actingAs($this->admin)->get('/admin/ads')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('admin/ads/index')
        ->has('ads.data', 2)
        ->has('placements', 9));

    $this->actingAs($this->admin)->get('/admin/ads?placement=category-inline&provider=awin')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->has('ads.data', 1)
        ->where('ads.data.0.id', $kept->id)
        ->where('ads.data.0.clicks', 17)
        ->where('filters.placement', 'category-inline'));
});

it('summarizes advertisements by mutually exclusive schedule state', function () {
    Advertisement::factory()->create();
    Advertisement::factory()->create(['starts_at' => now()->addDay()]);
    Advertisement::factory()->create(['ends_at' => now()->subMinute()]);
    Advertisement::factory()->create(['is_active' => false]);

    $this->actingAs($this->admin)->get('/admin/ads')->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/ads/index')
            ->where('summary.total', 4)
            ->where('summary.active', 1)
            ->where('summary.scheduled', 1)
            ->where('summary.expired', 1)
            ->where('summary.inactive', 1));
});

it('creates an image advertisement with a randomized upload', function () {
    $this->actingAs($this->admin)->post('/admin/ads', imageAdPayload())->assertRedirect();

    $ad = Advertisement::query()->firstOrFail();

    expect($ad->name)->toBe('Autumn banner')
        ->and($ad->provider)->toBe('custom')
        ->and($ad->placement)->toBe('category-inline')
        ->and($ad->format)->toBe('image')
        ->and($ad->alt_text)->toBe('Autumn sale')
        ->and($ad->is_active)->toBeTrue()
        ->and($ad->priority)->toBe(5)
        ->and($ad->created_by_user_id)->toBe($this->admin->id)
        ->and($ad->image_path)->not->toBeNull()
        ->and($ad->image_path)->not->toContain('banner.png')
        ->and($ad->image_url)->toContain($ad->image_path);

    Storage::disk('ads')->assertExists($ad->image_path);
});

it('sanitizes a pasted awin creative on save', function () {
    $snippet = <<<'HTML'
<!-- START ADVERTISER: Piscifun from awin.com -->
<a rel="sponsored" href="https://www.awin1.com/cread.php?s=4991274&amp;v=895098" onclick="alert(1)">
  <img src="https://www.awin1.com/cshow.php?s=4991274&amp;v=895098" border="0" onerror="alert(1)">
</a>
<script>alert(1)</script>
<!-- END ADVERTISER -->
HTML;

    $this->actingAs($this->admin)->post('/admin/ads', [
        'name' => 'Piscifun AWIN',
        'provider' => 'awin',
        'placement' => 'tool-top',
        'format' => 'html',
        'creative_html' => $snippet,
        'is_active' => true,
        'priority' => 10,
    ])->assertRedirect();

    $ad = Advertisement::query()->firstOrFail();

    expect($ad->creative_html)->toContain('<a ', 'rel="sponsored nofollow noopener"', 'target="_blank"', '<img')
        ->not->toContain('onclick', 'onerror', '<script', '<!--')
        ->and($ad->target_url)->toBe('https://www.awin1.com/cread.php?s=4991274&v=895098')
        ->and($ad->image_url)->toBe('https://www.awin1.com/cshow.php?s=4991274&v=895098');
});

it('validates advertisement input', function () {
    $this->actingAs($this->admin)->post('/admin/ads', imageAdPayload(['placement' => 'not-a-placement']))
        ->assertSessionHasErrors('placement');

    $this->actingAs($this->admin)->post('/admin/ads', imageAdPayload(['target_url' => 'http://advertiser.example']))
        ->assertSessionHasErrors('target_url');

    $this->actingAs($this->admin)->post('/admin/ads', imageAdPayload(['image' => UploadedFile::fake()->create('ad.svg', 10, 'image/svg+xml')]))
        ->assertSessionHasErrors('image');

    $this->actingAs($this->admin)->post('/admin/ads', imageAdPayload(['alt_text' => '']))
        ->assertSessionHasErrors('alt_text');

    $this->actingAs($this->admin)->post('/admin/ads', [
        'name' => 'Unsafe', 'provider' => 'awin', 'placement' => 'tool-top', 'format' => 'html',
        'creative_html' => '<a href="https://evil.example/x"><img src="https://evil.example/x.png"></a>',
        'is_active' => true, 'priority' => 0,
    ])->assertSessionHasErrors('creative_html');

    expect(Advertisement::query()->count())->toBe(0);
});

it('updates, toggles, and deletes advertisements while cleaning uploads', function () {
    $this->actingAs($this->admin)->post('/admin/ads', imageAdPayload());
    $ad = Advertisement::query()->firstOrFail();
    $path = $ad->image_path;

    $this->actingAs($this->admin)->put("/admin/ads/{$ad->id}", imageAdPayload([
        'name' => 'Renamed banner',
        'is_active' => false,
        'priority' => 9,
    ]))->assertRedirect();

    $ad->refresh();

    expect($ad->name)->toBe('Renamed banner')
        ->and($ad->is_active)->toBeFalse()
        ->and($ad->priority)->toBe(9);

    $this->actingAs($this->admin)->post("/admin/ads/{$ad->id}/toggle")->assertRedirect();
    expect($ad->refresh()->is_active)->toBeTrue();

    $this->actingAs($this->admin)->delete("/admin/ads/{$ad->id}")->assertRedirect(route('admin.ads.index'));

    expect(Advertisement::query()->count())->toBe(0);
    Storage::disk('ads')->assertMissing($path);
});

it('replaces a previous upload when a new image is provided', function () {
    $this->actingAs($this->admin)->post('/admin/ads', imageAdPayload());
    $ad = Advertisement::query()->firstOrFail();
    $first = $ad->image_path;

    $this->actingAs($this->admin)->put("/admin/ads/{$ad->id}", imageAdPayload([
        'image' => UploadedFile::fake()->image('replacement.jpg', 300, 100),
    ]));

    $ad->refresh();

    expect($ad->image_path)->not->toBe($first);

    Storage::disk('ads')->assertMissing($first);
    Storage::disk('ads')->assertExists($ad->image_path);
});
