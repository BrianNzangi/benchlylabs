<?php

use App\Enums\ContentStatus;
use App\Models\Page;
use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(LazilyRefreshDatabase::class);

it('filters pages by search and status', function () {
    $admin = User::factory()->admin()->create();

    Page::factory()->create([
        'title' => 'About Benchly',
        'slug' => 'about-benchly',
        'status' => ContentStatus::Draft,
    ]);
    Page::factory()->create([
        'title' => 'Privacy policy',
        'slug' => 'privacy-policy',
        'status' => ContentStatus::Published,
        'published_at' => now(),
    ]);

    $this->actingAs($admin)->get('/admin/content/pages?search=%20%20ABOUT%20%20')
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/content/pages')
            ->where('summary.total', 2)
            ->where('summary.published', 1)
            ->where('summary.draft', 1)
            ->where('summary.scheduled', 0)
            ->where('summary.archived', 0)
            ->where('filters.search', 'ABOUT')
            ->has('pages.data', 1)
            ->where('pages.data.0.slug', 'about-benchly'));

    $this->actingAs($admin)->get('/admin/content/pages?search=privacy-policy')
        ->assertInertia(fn (Assert $page) => $page
            ->has('pages.data', 1)
            ->where('pages.data.0.slug', 'privacy-policy'));

    $this->actingAs($admin)->get('/admin/content/pages?status=published')
        ->assertInertia(fn (Assert $page) => $page
            ->has('pages.data', 1)
            ->where('pages.data.0.slug', 'privacy-policy'));
});

it('paginates filtered results and preserves query parameters', function () {
    $admin = User::factory()->admin()->create();

    Page::factory()->count(15)->create(['title' => 'Policy page']);
    Page::factory()->count(10)->create(['title' => 'Legal page']);

    $this->actingAs($admin)->get('/admin/content/pages?search=Policy&per_page=10')
        ->assertInertia(fn (Assert $page) => $page
            ->where('pages.total', 15)
            ->where('pages.per_page', 10)
            ->where('pages.current_page', 1)
            ->has('pages.data', 10));

    $this->actingAs($admin)->get('/admin/content/pages?search=Policy&per_page=10&page=2')
        ->assertInertia(fn (Assert $page) => $page
            ->where('pages.current_page', 2)
            ->has('pages.data', 5)
            ->where('pages.links', function ($links): bool {
                $urls = collect($links)->pluck('url')->filter();

                return $urls->isNotEmpty()
                    && $urls->every(fn (string $url): bool => str_contains($url, 'search=Policy') && str_contains($url, 'per_page=10'));
            }));
});

it('sorts by title and by most recently updated', function () {
    $admin = User::factory()->admin()->create();

    $this->travelTo(now()->subDay());
    Page::factory()->create(['title' => 'Older page', 'slug' => 'older-page']);
    $this->travelBack();
    Page::factory()->create(['title' => 'Newer page', 'slug' => 'newer-page']);
    Page::factory()->create(['title' => 'Alpha page', 'slug' => 'alpha-page']);

    $this->actingAs($admin)->get('/admin/content/pages?sort=title&per_page=50')
        ->assertInertia(fn (Assert $page) => $page->where('pages.data.0.title', 'Alpha page'));

    $this->actingAs($admin)->get('/admin/content/pages?sort=updated&per_page=50')
        ->assertInertia(fn (Assert $page) => $page->where('pages.data.0.slug', 'alpha-page'));

    $this->actingAs($admin)->get('/admin/content/pages?sort=oldest&per_page=50')
        ->assertInertia(fn (Assert $page) => $page->where('pages.data.0.slug', 'older-page'));
});

it('returns human readable dates, status and public url', function () {
    $admin = User::factory()->admin()->create();

    Page::factory()->create([
        'title' => 'Published page',
        'slug' => 'published-page',
        'status' => ContentStatus::Published,
        'published_at' => now()->subDays(3),
    ]);
    Page::factory()->create([
        'title' => 'Draft page',
        'slug' => 'draft-page',
        'status' => ContentStatus::Draft,
        'published_at' => null,
    ]);
    Page::factory()->create([
        'title' => 'Scheduled page',
        'slug' => 'scheduled-page',
        'status' => ContentStatus::Scheduled,
        'published_at' => null,
        'scheduled_at' => now()->addDays(2),
    ]);

    $this->actingAs($admin)->get('/admin/content/pages?search=published-page')
        ->assertInertia(fn (Assert $page) => $page
            ->where('pages.data.0.status_label', 'Published')
            ->where('pages.data.0.published_at_human', fn (string $value): bool => preg_match('/^[A-Z][a-z]{2} \d{1,2}, \d{4}$/', $value) === 1)
            ->where('pages.data.0.updated_at_human', fn (string $value): bool => preg_match('/^[A-Z][a-z]{2} \d{1,2}, \d{4}$/', $value) === 1)
            ->where('pages.data.0.public_url', route('pages.show', 'published-page')));

    $this->actingAs($admin)->get('/admin/content/pages?search=draft-page')
        ->assertInertia(fn (Assert $page) => $page->where('pages.data.0.published_at_human', 'Not published'));

    $this->actingAs($admin)->get('/admin/content/pages?search=scheduled-page')
        ->assertInertia(fn (Assert $page) => $page->where('pages.data.0.published_at_human', fn (string $value): bool => str_starts_with($value, 'Scheduled for')));
});

it('rejects an overlong search term', function () {
    $admin = User::factory()->admin()->create();

    $this->actingAs($admin)
        ->get('/admin/content/pages?search='.str_repeat('a', 101))
        ->assertSessionHasErrors('search');
});

it('requires an administrator to view the page list', function () {
    $this->get('/admin/content/pages')->assertRedirect('/admin/login');

    $this->actingAs(User::factory()->create())->get('/admin/content/pages')->assertForbidden();
});
