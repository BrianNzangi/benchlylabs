<?php

use App\Models\OpenGraphSetting;
use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

uses(LazilyRefreshDatabase::class);

beforeEach(function () {
    Storage::fake('open_graph');

    $this->admin = User::factory()->admin()->create();
});

it('protects the open graph settings page', function () {
    $this->get('/admin/opengraph')->assertRedirect(route('admin.login'));

    $this->actingAs(User::factory()->create())
        ->get('/admin/opengraph')
        ->assertForbidden();
});

it('renders the open graph settings page for admins', function () {
    $this->actingAs($this->admin)
        ->get('/admin/opengraph')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/opengraph')
            ->where('homepage.title', null)
            ->where('disk', 'open_graph')
            ->missing('tools'));
});

it('saves the homepage default and applies its image to pages without an override', function () {
    $this->actingAs($this->admin)
        ->put('/admin/opengraph', [
            'title' => 'Shared Benchly title',
            'description' => 'Shared Benchly description.',
            'image' => UploadedFile::fake()->image('social.png', 1200, 630),
            'image_alt' => 'Benchly Labs social card',
        ])
        ->assertRedirect();

    $setting = OpenGraphSetting::query()->where('key', 'homepage')->firstOrFail();
    $image = Storage::disk('open_graph')->url((string) $setting->image_path);

    Storage::disk('open_graph')->assertExists((string) $setting->image_path);

    $this->get('/')->assertInertia(fn (Assert $page) => $page
        ->where('seo.openGraph.title', 'Shared Benchly title')
        ->where('seo.openGraph.description', 'Shared Benchly description.')
        ->where('seo.openGraph.image', $image)
        ->where('seo.openGraph.imageAlt', 'Benchly Labs social card'));

    $this->get('/contact')->assertInertia(fn (Assert $page) => $page
        ->where('seo.openGraph.title', 'Contact Benchly Labs | Benchly Labs')
        ->where('seo.openGraph.image', $image));
});

it('saves and removes tool overrides through the tools registry', function () {
    $this->actingAs($this->admin)
        ->put('/admin/tools/merge-pdf', [
            'icon_background' => '#3B82F6',
            'og_title' => 'Merge PDFs together',
            'og_description' => 'Combine PDF files into one private document.',
            'og_image' => UploadedFile::fake()->image('merge.png', 1200, 630),
            'og_image_alt' => 'Merge PDF Open Graph image',
        ])
        ->assertRedirect();

    $setting = OpenGraphSetting::query()->where('key', 'tool:merge-pdf')->firstOrFail();
    $image = Storage::disk('open_graph')->url((string) $setting->image_path);

    $this->get('/workspace/merge')->assertInertia(fn (Assert $page) => $page
        ->where('seo.openGraph.title', 'Merge PDFs together')
        ->where('seo.openGraph.description', 'Combine PDF files into one private document.')
        ->where('seo.openGraph.image', $image)
        ->where('seo.openGraph.imageAlt', 'Merge PDF Open Graph image'));

    $this->actingAs($this->admin)
        ->put('/admin/tools/merge-pdf', [
            'icon_background' => '#3B82F6',
            'remove_og_image' => true,
        ])
        ->assertRedirect();

    expect(OpenGraphSetting::query()->where('key', 'tool:merge-pdf')->exists())->toBeFalse();

    $this->get('/workspace/merge')->assertInertia(fn (Assert $page) => $page
        ->where('seo.openGraph.title', 'Free Merge PDF Online | Combine PDFs | Benchly Labs')
        ->where('seo.openGraph.image', url('/brand/benchly-labs-og.png')));
});

it('rejects unknown tools and invalid uploads', function () {
    $this->actingAs($this->admin)
        ->put('/admin/tools/not-a-tool', [])
        ->assertNotFound();

    $this->actingAs($this->admin)
        ->put('/admin/opengraph', [
            'title' => 'Test',
            'image' => UploadedFile::fake()->create('document.pdf', 100, 'application/pdf'),
        ])
        ->assertSessionHasErrors('image');
});
