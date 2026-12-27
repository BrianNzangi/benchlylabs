<?php

use App\Enums\ContentStatus;
use App\Models\Article;
use App\Models\ContentCategory;
use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(LazilyRefreshDatabase::class);

it('filters articles by search, category and status', function () {
    $admin = User::factory()->admin()->create();
    $basics = ContentCategory::factory()->create(['name' => 'Basics', 'slug' => 'basics']);
    $other = ContentCategory::factory()->create(['name' => 'Other', 'slug' => 'other']);

    Article::factory()->create([
        'title' => 'Merge PDFs',
        'slug' => 'merge-pdfs',
        'category_id' => $basics->id,
        'status' => ContentStatus::Draft,
    ]);
    Article::factory()->create([
        'title' => 'Split PDFs',
        'slug' => 'split-pdfs',
        'category_id' => $other->id,
        'status' => ContentStatus::Published,
        'published_at' => now(),
    ]);

    $this->actingAs($admin)->get('/admin/content/articles?search=%20%20MERGE%20%20')
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/content/articles')
            ->where('summary.total', 2)
            ->where('summary.published', 1)
            ->where('summary.draft', 1)
            ->where('summary.scheduled', 0)
            ->where('summary.archived', 0)
            ->where('filters.search', 'MERGE')
            ->has('articles.data', 1)
            ->where('articles.data.0.slug', 'merge-pdfs'));

    $this->actingAs($admin)->get('/admin/content/articles?search=split-pdfs')
        ->assertInertia(fn (Assert $page) => $page
            ->has('articles.data', 1)
            ->where('articles.data.0.slug', 'split-pdfs'));

    $this->actingAs($admin)->get('/admin/content/articles?category='.$basics->id)
        ->assertInertia(fn (Assert $page) => $page
            ->has('articles.data', 1)
            ->where('articles.data.0.slug', 'merge-pdfs'));

    $this->actingAs($admin)->get('/admin/content/articles?status=published')
        ->assertInertia(fn (Assert $page) => $page
            ->has('articles.data', 1)
            ->where('articles.data.0.slug', 'split-pdfs'));
});

it('paginates filtered results and preserves query parameters', function () {
    $admin = User::factory()->admin()->create();
    $category = ContentCategory::factory()->create();

    Article::factory()->count(15)->create(['title' => 'Merge guide', 'category_id' => $category->id]);
    Article::factory()->count(10)->create(['title' => 'Split guide', 'category_id' => $category->id]);

    $this->actingAs($admin)->get('/admin/content/articles?search=Merge&per_page=10')
        ->assertInertia(fn (Assert $page) => $page
            ->where('articles.total', 15)
            ->where('articles.per_page', 10)
            ->where('articles.current_page', 1)
            ->has('articles.data', 10));

    $this->actingAs($admin)->get('/admin/content/articles?search=Merge&per_page=10&page=2')
        ->assertInertia(fn (Assert $page) => $page
            ->where('articles.current_page', 2)
            ->has('articles.data', 5)
            ->where('articles.links', function ($links): bool {
                $urls = collect($links)->pluck('url')->filter();

                return $urls->isNotEmpty()
                    && $urls->every(fn (string $url): bool => str_contains($url, 'search=Merge') && str_contains($url, 'per_page=10'));
            }));
});

it('sorts by title and by most recently updated', function () {
    $admin = User::factory()->admin()->create();

    $this->travelTo(now()->subDay());
    Article::factory()->create(['title' => 'Older article', 'slug' => 'older-article']);
    $this->travelBack();
    Article::factory()->create(['title' => 'Newer article', 'slug' => 'newer-article']);
    Article::factory()->create(['title' => 'Alpha article', 'slug' => 'alpha-article']);

    $this->actingAs($admin)->get('/admin/content/articles?sort=title&per_page=50')
        ->assertInertia(fn (Assert $page) => $page->where('articles.data.0.title', 'Alpha article'));

    $this->actingAs($admin)->get('/admin/content/articles?sort=updated&per_page=50')
        ->assertInertia(fn (Assert $page) => $page->where('articles.data.0.slug', 'alpha-article'));
});

it('returns human readable dates, category, status and image metadata', function () {
    $admin = User::factory()->admin()->create();
    $category = ContentCategory::factory()->create(['name' => 'Basics', 'slug' => 'basics']);

    Article::factory()->create([
        'title' => 'Published article',
        'slug' => 'published-article',
        'category_id' => $category->id,
        'status' => ContentStatus::Published,
        'published_at' => now()->subDays(3),
        'featured_image' => 'covers/published-article.svg',
    ]);
    Article::factory()->create([
        'title' => 'Draft article',
        'slug' => 'draft-article',
        'status' => ContentStatus::Draft,
        'published_at' => null,
    ]);
    Article::factory()->create([
        'title' => 'Scheduled article',
        'slug' => 'scheduled-article',
        'status' => ContentStatus::Scheduled,
        'published_at' => null,
        'scheduled_at' => now()->addDays(2),
    ]);

    $this->actingAs($admin)->get('/admin/content/articles?search=published-article')
        ->assertInertia(fn (Assert $page) => $page
            ->where('articles.data.0.category.name', 'Basics')
            ->where('articles.data.0.status_label', 'Published')
            ->where('articles.data.0.published_at_human', fn (string $value): bool => preg_match('/^[A-Z][a-z]{2} \d{1,2}, \d{4}$/', $value) === 1)
            ->where('articles.data.0.updated_at_human', fn (string $value): bool => preg_match('/^[A-Z][a-z]{2} \d{1,2}, \d{4}$/', $value) === 1)
            ->where('articles.data.0.featured_image_url', fn (string $value): bool => str_contains($value, 'covers/published-article.svg'))
            ->where('articles.data.0.public_url', route('blog.show', 'published-article')));

    $this->actingAs($admin)->get('/admin/content/articles?search=draft-article')
        ->assertInertia(fn (Assert $page) => $page->where('articles.data.0.published_at_human', 'Not published'));

    $this->actingAs($admin)->get('/admin/content/articles?search=scheduled-article')
        ->assertInertia(fn (Assert $page) => $page->where('articles.data.0.published_at_human', fn (string $value): bool => str_starts_with($value, 'Scheduled for')));
});

it('rejects an overlong search term', function () {
    $admin = User::factory()->admin()->create();

    $this->actingAs($admin)
        ->get('/admin/content/articles?search='.str_repeat('a', 101))
        ->assertSessionHasErrors('search');
});

it('requires an administrator to view the article list', function () {
    $this->get('/admin/content/articles')->assertRedirect('/admin/login');

    $this->actingAs(User::factory()->create())->get('/admin/content/articles')->assertForbidden();
});
