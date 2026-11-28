<?php

use App\Enums\ContentStatus;
use App\Models\Article;
use App\Models\ContentCategory;
use App\Models\Page;
use App\Models\User;

beforeEach(function () {
    $this->admin = User::factory()->admin()->create();
});

function articlePayload(array $overrides = []): array
{
    return [
        'title' => 'Merging PDFs safely',
        'slug' => 'merging-pdfs-safely',
        'excerpt' => 'A practical guide to merging PDF files.',
        'body' => "# Merging PDFs\n\nUse the merge tool.",
        'status' => 'draft',
        ...$overrides,
    ];
}

it('renders the article and page editors', function () {
    $article = Article::factory()->create();

    $this->actingAs($this->admin)
        ->get('/admin/content/articles/create')
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('admin/content/article-form')->where('mode', 'create')->where('article', null));

    $this->actingAs($this->admin)
        ->get("/admin/content/articles/{$article->id}/edit")
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('admin/content/article-form')->where('mode', 'edit')->where('article.id', $article->id));

    $this->actingAs($this->admin)
        ->get('/admin/content/pages/create')
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('admin/content/page-form')->where('mode', 'create')->where('page', null));
});

it('creates an article draft and opens it in the editor', function () {
    $response = $this->actingAs($this->admin)->post('/admin/content/articles', articlePayload());

    $article = Article::sole();
    $response->assertRedirect(route('admin.content.articles.edit', $article));

    expect($article->status)->toBe(ContentStatus::Draft)
        ->and($article->author_id)->toBe($this->admin->id)
        ->and($article->published_at)->toBeNull();
});

it('publishes an article from the editor with a publication timestamp', function () {
    $this->actingAs($this->admin)->post('/admin/content/articles', articlePayload(['status' => 'published']));

    $article = Article::sole();

    expect($article->status)->toBe(ContentStatus::Published)
        ->and($article->published_at)->not->toBeNull()
        ->and($article->scheduled_at)->toBeNull();
});

it('saves and toggles the featured flag from the article editor', function () {
    $this->actingAs($this->admin)->post('/admin/content/articles', articlePayload(['featured' => true]));

    $article = Article::sole();
    expect($article->featured)->toBeTrue();

    $this->actingAs($this->admin)
        ->put(route('admin.content.articles.update', $article), articlePayload([
            'title' => $article->title,
            'slug' => $article->slug,
            'featured' => false,
        ]))
        ->assertRedirect();

    expect($article->fresh()->featured)->toBeFalse();
});

it('leaves the featured flag unchanged when it is omitted from an update', function () {
    $article = Article::factory()->create(['featured' => true]);

    $this->actingAs($this->admin)
        ->put(route('admin.content.articles.update', $article), articlePayload([
            'title' => $article->title,
            'slug' => $article->slug,
        ]))
        ->assertRedirect();

    expect($article->fresh()->featured)->toBeTrue();
});

it('requires a future date when scheduling content', function () {
    $this->actingAs($this->admin)
        ->post('/admin/content/articles', articlePayload(['status' => 'scheduled']))
        ->assertSessionHasErrors('scheduled_at');

    $this->actingAs($this->admin)
        ->post('/admin/content/articles', articlePayload(['status' => 'scheduled', 'scheduled_at' => now()->subDay()->toIso8601String()]))
        ->assertSessionHasErrors('scheduled_at');

    $this->actingAs($this->admin)
        ->post('/admin/content/articles', articlePayload(['status' => 'scheduled', 'scheduled_at' => now()->addDay()->toIso8601String()]))
        ->assertRedirect();

    expect(Article::sole()->status)->toBe(ContentStatus::Scheduled)
        ->and(Article::sole()->scheduled_at)->not->toBeNull();
});

it('enforces unique slugs per content type', function () {
    Article::factory()->create(['slug' => 'shared-slug']);

    $this->actingAs($this->admin)
        ->post('/admin/content/articles', articlePayload(['slug' => 'shared-slug']))
        ->assertSessionHasErrors('slug');

    $this->actingAs($this->admin)
        ->post('/admin/content/pages', [
            'title' => 'Shared slug page',
            'slug' => 'shared-slug',
            'body' => '# Page',
            'status' => 'draft',
        ])
        ->assertRedirect();

    expect(Page::sole()->slug)->toBe('shared-slug');
});

it('ignores the current record when checking slug uniqueness on update', function () {
    $article = Article::factory()->create(['slug' => 'existing-slug']);

    $this->actingAs($this->admin)
        ->put(route('admin.content.articles.update', $article), articlePayload(['slug' => 'existing-slug']))
        ->assertRedirect();

    expect($article->fresh()->slug)->toBe('existing-slug');
});

it('reverts published content to a draft and clears the publication date', function () {
    $article = Article::factory()->create(['status' => ContentStatus::Published, 'published_at' => now()->subHour()]);

    $this->actingAs($this->admin)
        ->put(route('admin.content.articles.update', $article), articlePayload([
            'title' => $article->title,
            'slug' => $article->slug,
            'status' => 'draft',
        ]))
        ->assertRedirect();

    expect($article->fresh()->status)->toBe(ContentStatus::Draft)
        ->and($article->fresh()->published_at)->toBeNull();
});

it('creates a page and redirects to its editor', function () {
    $response = $this->actingAs($this->admin)->post('/admin/content/pages', [
        'title' => 'About Benchly',
        'slug' => 'about-benchly',
        'excerpt' => 'Who we are.',
        'body' => '# About',
        'canonical_url' => 'https://example.com/about',
        'status' => 'published',
    ]);

    $page = Page::sole();
    $response->assertRedirect(route('admin.content.pages.edit', $page));

    expect($page->status)->toBe(ContentStatus::Published)
        ->and($page->excerpt)->toBe('Who we are.')
        ->and($page->canonical_url)->toBe('https://example.com/about')
        ->and($page->published_at)->not->toBeNull();
});

it('updates a category and enforces slug uniqueness on edit', function () {
    $category = ContentCategory::create(['name' => 'Guides', 'slug' => 'guides']);
    ContentCategory::create(['name' => 'Tutorials', 'slug' => 'tutorials']);

    $this->actingAs($this->admin)
        ->put(route('admin.content.categories.update', $category), ['name' => 'Guides', 'slug' => 'tutorials'])
        ->assertSessionHasErrors('slug');

    $this->actingAs($this->admin)
        ->put(route('admin.content.categories.update', $category), ['name' => 'How-to guides', 'slug' => 'how-to-guides'])
        ->assertRedirect();

    expect($category->fresh()->name)->toBe('How-to guides')
        ->and($category->fresh()->slug)->toBe('how-to-guides');
});

it('supports quick status actions including returning to draft', function () {
    $article = Article::factory()->create(['status' => ContentStatus::Published, 'published_at' => now()->subHour()]);

    $this->actingAs($this->admin)
        ->post(route('admin.content.articles.action', [$article, 'draft']))
        ->assertRedirect();

    expect($article->fresh()->status)->toBe(ContentStatus::Draft)
        ->and($article->fresh()->published_at)->toBeNull();
});
