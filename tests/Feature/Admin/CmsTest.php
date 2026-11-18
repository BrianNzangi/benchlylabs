<?php

use App\Enums\ContentStatus;
use App\Models\Article;
use App\Models\Page;
use App\Models\User;
use App\Services\Content\ContentRenderer;

test('public content only exposes published content', function () {
    $draft = Article::factory()->create(['slug' => 'private-draft']);
    $published = Article::factory()->create(['slug' => 'public-article', 'status' => ContentStatus::Published, 'published_at' => now()]);
    $this->get('/blog/public-article')->assertOk();
    $this->get('/blog/private-draft')->assertNotFound();
});

test('scheduled content remains private before its publication time', function () {
    $page = Page::factory()->create(['slug' => 'future-page', 'status' => ContentStatus::Scheduled, 'scheduled_at' => now()->addDay()]);
    $this->get('/pages/future-page')->assertNotFound();
});

test('article previews are private no-store and admin-only', function () {
    $article = Article::factory()->create(['slug' => 'preview-only', 'body' => '<script>alert(1)</script>\n# Preview body']);
    $admin = User::factory()->admin()->create();

    $this->actingAs($admin)->get(route('admin.content.articles.preview', $article))
        ->assertOk()
        ->assertHeader('Cache-Control', 'max-age=0, no-store, private')
        ->assertHeader('X-Robots-Tag', 'noindex, nofollow, noarchive')
        ->assertInertia(fn ($page) => $page->component('content/article')->where('preview', true)->where('article.id', $article->id));

    auth()->logout();
    $this->get(route('admin.content.articles.preview', $article))->assertRedirect('/admin/login');

    $this->actingAs(User::factory()->create())->get(route('admin.content.articles.preview', $article))->assertForbidden();
});

test('page previews render private draft content without publishing it', function () {
    $page = Page::factory()->create(['slug' => 'page-preview', 'body' => '# Private page']);
    $admin = User::factory()->admin()->create();

    $this->actingAs($admin)->get(route('admin.content.pages.preview', $page))
        ->assertOk()
        ->assertHeader('Cache-Control', 'max-age=0, no-store, private')
        ->assertHeader('X-Robots-Tag', 'noindex, nofollow, noarchive')
        ->assertInertia(fn ($inertiaPage) => $inertiaPage->component('content/page')->where('preview', true)->where('page.id', $page->id));

    expect($page->fresh()->status->value)->toBe('draft');
});

test('markdown renderer strips raw html and unsafe links while preserving markdown', function () {
    $html = app(ContentRenderer::class)->render(
        "# Safe heading\n\n<script>alert(1)</script>\n\n<img src=x onerror=alert(1)>\n\n[unsafe](javascript:alert(1)) and [safe](https://example.com)\n\n- one\n- two\n\n```php\necho 'safe';\n```",
    );

    expect($html)
        ->toContain('<h1>Safe heading</h1>', '<ul>', '<code class="language-php">', 'href="https://example.com"')
        ->not->toContain('<script', '<img', 'onerror', 'javascript:');
});
