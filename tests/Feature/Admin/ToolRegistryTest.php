<?php

use App\Models\OpenGraphSetting;
use App\Models\ToolAsset;
use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

uses(LazilyRefreshDatabase::class);

beforeEach(function () {
    Storage::fake('tool_assets');
    Storage::fake('open_graph');

    $this->admin = User::factory()->admin()->create();
});

it('protects the tool registry routes', function () {
    $this->get('/admin/tools')->assertRedirect(route('admin.login'));
    $this->get('/admin/tools/merge-pdf/edit')->assertRedirect(route('admin.login'));
    $this->put('/admin/tools/merge-pdf', [])->assertRedirect(route('admin.login'));

    $member = User::factory()->create();
    $this->actingAs($member)->get('/admin/tools')->assertForbidden();
    $this->actingAs($member)->put('/admin/tools/merge-pdf', [])->assertForbidden();
});

it('renders the tool registry with fallback asset state', function () {
    $this->actingAs($this->admin)->get('/admin/tools')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/tools/index')
            ->has('tools', 19)
            ->where('summary.total', 19)
            ->where('summary.icons', 0)
            ->where('summary.artwork', 0)
            ->where('summary.openGraph', 0));

    $this->actingAs($this->admin)->get('/admin/tools/merge-pdf/edit')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/tools/edit')
            ->where('tool.id', 'merge-pdf')
            ->where('assets.iconUrl', null)
            ->where('assets.iconBackground', '#3B82F6')
            ->where('assets.iconIsCustom', false)
            ->where('assets.artworkUrl', '/images/apps/merge-pdf.svg')
            ->where('assets.artworkIsCustom', false)
            ->where('openGraph.title', null));

    $this->actingAs($this->admin)->get('/admin/tools/not-a-tool/edit')->assertNotFound();
});

it('uploads sanitized icons, artwork, and per-tool open graph images', function () {
    $svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><script>alert(1)</script><rect width="64" height="64" fill="#fff"/></svg>';

    $this->actingAs($this->admin)->put('/admin/tools/merge-pdf', [
        'icon' => UploadedFile::fake()->createWithContent('merge.svg', $svg),
        'icon_background' => '#18181b',
        'artwork' => UploadedFile::fake()->image('merge-artwork.png', 800, 600),
        'artwork_alt' => 'Two PDFs combining into one',
        'og_title' => 'Merge PDFs together',
        'og_description' => 'Combine PDF files into one private document.',
        'og_image' => UploadedFile::fake()->image('merge-og.png', 1200, 630),
        'og_image_alt' => 'Merge PDF social card',
    ])->assertSessionHasNoErrors()->assertRedirect();

    $asset = ToolAsset::query()->where('tool_id', 'merge-pdf')->firstOrFail();
    $icon = Storage::disk('tool_assets')->get((string) $asset->icon_path);

    expect($asset->icon_background)->toBe('#18181B')
        ->and($asset->icon_mime)->toBe('image/svg+xml')
        ->and($asset->artwork_alt)->toBe('Two PDFs combining into one')
        ->and($icon)->toContain('<svg')
        ->and($icon)->not->toContain('<script');

    Storage::disk('tool_assets')->assertExists((string) $asset->artwork_path);

    $openGraph = OpenGraphSetting::query()->where('key', 'tool:merge-pdf')->firstOrFail();
    Storage::disk('open_graph')->assertExists((string) $openGraph->image_path);

    $iconUrl = Storage::disk('tool_assets')->url((string) $asset->icon_path);
    $artworkUrl = Storage::disk('tool_assets')->url((string) $asset->artwork_path);
    $ogImageUrl = Storage::disk('open_graph')->url((string) $openGraph->image_path);

    $this->get('/workspace/merge')->assertInertia(fn (Assert $page) => $page
        ->where('tool.iconUrl', $iconUrl)
        ->where('tool.iconBackground', '#18181B')
        ->where('tool.artworkUrl', $artworkUrl)
        ->where('tool.artworkIsCustom', true)
        ->where('seo.openGraph.title', 'Merge PDFs together')
        ->where('seo.openGraph.description', 'Combine PDF files into one private document.')
        ->where('seo.openGraph.image', $ogImageUrl)
        ->where('seo.openGraph.imageAlt', 'Merge PDF social card'));

    $this->get('/workspace')->assertInertia(fn (Assert $page) => $page
        ->where('groups', function ($groups) use ($iconUrl, $artworkUrl): bool {
            $tool = collect($groups)->flatMap(fn (array $group) => $group['tools'])->firstWhere('id', 'merge-pdf');

            return $tool !== null
                && $tool['iconUrl'] === $iconUrl
                && $tool['iconBackground'] === '#18181B'
                && $tool['artworkUrl'] === $artworkUrl;
        }));
});

it('replaces and removes stored assets without leaving the old objects behind', function () {
    $this->actingAs($this->admin)->put('/admin/tools/merge-pdf', [
        'icon' => UploadedFile::fake()->image('first.png', 64, 64),
        'icon_background' => '#3B82F6',
    ])->assertSessionHasNoErrors();

    $first = ToolAsset::query()->where('tool_id', 'merge-pdf')->firstOrFail();
    $firstPath = (string) $first->icon_path;

    $this->actingAs($this->admin)->put('/admin/tools/merge-pdf', [
        'icon' => UploadedFile::fake()->image('second.png', 48, 48),
        'icon_background' => '#7C3AED',
    ])->assertSessionHasNoErrors();

    $second = $first->fresh();

    Storage::disk('tool_assets')->assertMissing($firstPath);
    Storage::disk('tool_assets')->assertExists((string) $second->icon_path);
    expect($second->icon_path)->not->toBe($firstPath)
        ->and($second->icon_background)->toBe('#7C3AED');

    $this->actingAs($this->admin)->put('/admin/tools/merge-pdf', [
        'icon_background' => '#7C3AED',
        'remove_icon' => true,
    ])->assertSessionHasNoErrors();

    $removed = $second->fresh();
    Storage::disk('tool_assets')->assertMissing((string) $second->icon_path);
    expect($removed->icon_path)->toBeNull();

    $this->get('/workspace/merge')->assertInertia(fn (Assert $page) => $page
        ->where('tool.iconUrl', null)
        ->where('tool.artworkUrl', '/images/apps/merge-pdf.svg'));
});

it('copies existing open graph images to the newly configured disk', function () {
    Storage::fake('r2');
    config()->set('seo.open_graph.disk', 'r2');

    Storage::disk('open_graph')->put('images/legacy.png', 'legacy-image');
    OpenGraphSetting::query()->create([
        'key' => 'tool:merge-pdf',
        'scope' => 'tool',
        'tool_id' => 'merge-pdf',
        'image_path' => 'images/legacy.png',
    ]);

    $this->artisan('media:migrate-open-graph', ['--from' => 'open_graph'])->assertSuccessful();

    Storage::disk('r2')->assertExists('images/legacy.png');
    expect(Storage::disk('r2')->get('images/legacy.png'))->toBe('legacy-image');
});

it('rejects unsupported and incorrectly sized assets', function () {
    $this->actingAs($this->admin)->put('/admin/tools/merge-pdf', [
        'icon' => UploadedFile::fake()->create('icon.pdf', 10, 'application/pdf'),
        'icon_background' => '#3B82F6',
        'artwork' => UploadedFile::fake()->image('wide.png', 1200, 300),
        'og_image' => UploadedFile::fake()->image('square.png', 800, 800),
    ])->assertSessionHasErrors(['icon', 'artwork', 'og_image']);

    $this->actingAs($this->admin)->put('/admin/tools/merge-pdf', [
        'icon_background' => 'blue',
    ])->assertSessionHasErrors('icon_background');

    expect(ToolAsset::query()->count())->toBe(0);
});
