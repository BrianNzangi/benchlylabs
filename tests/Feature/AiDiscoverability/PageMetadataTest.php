<?php

use App\Enums\ContentStatus;
use App\Models\Article;
use App\Models\ContentCategory;
use App\Models\Page;
use App\Models\User;
use Database\Seeders\AboutPageSeeder;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(LazilyRefreshDatabase::class);

it('serves the about page with canonical metadata and about structured data', function () {
    $this->seed(AboutPageSeeder::class);

    $this->get('/about')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('content/page')
        ->where('page.slug', 'about')
        ->where('seo.title', 'About Benchly Labs | Free PDF & Document Tools')
        ->where('seo.canonical', url('/about'))
        ->where('seo.robots', 'index, follow')
        ->where('seo.jsonLd.0.@type', 'Organization')
        ->where('seo.jsonLd.1.@type', 'WebSite')
        ->where('seo.jsonLd.2.@type', 'AboutPage')
        ->where('seo.jsonLd.3.@type', 'BreadcrumbList'));
});

it('does not expose an about page that is not published', function () {
    Page::factory()->create(['slug' => 'about', 'status' => ContentStatus::Draft]);

    $this->get('/about')->assertNotFound();
});

it('renders the branded error page for pages that are no longer public', function () {
    Page::factory()->create(['slug' => 'retired-page', 'status' => ContentStatus::Archived]);

    $this->get('/pages/retired-page')->assertNotFound()->assertInertia(fn (Assert $page) => $page
        ->component('error')
        ->where('status', 404));
});

it('renders article metadata and article structured data', function () {
    $category = ContentCategory::factory()->create(['name' => 'Guides', 'slug' => 'guides']);
    $article = Article::factory()->create([
        'title' => 'How to merge PDFs',
        'slug' => 'how-to-merge-pdfs',
        'excerpt' => 'A practical walkthrough.',
        'category_id' => $category->id,
        'status' => ContentStatus::Published,
        'published_at' => now()->subDay(),
    ]);

    $this->get('/blog/how-to-merge-pdfs')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('content/article')
        ->where('seo.title', 'How to merge PDFs | Benchly Labs')
        ->where('seo.description', 'A practical walkthrough.')
        ->where('seo.canonical', url('/blog/how-to-merge-pdfs'))
        ->where('seo.type', 'article')
        ->where('seo.publishedAt', $article->published_at->toAtomString())
        ->where('seo.jsonLd.2.@type', 'Article')
        ->where('seo.jsonLd.2.headline', 'How to merge PDFs')
        ->where('seo.jsonLd.2.mainEntityOfPage.@id', url('/blog/how-to-merge-pdfs'))
        ->where('seo.jsonLd.3.@type', 'BreadcrumbList'));
});

it('uses a stored canonical url instead of the generated blog url', function () {
    Article::factory()->create([
        'slug' => 'canonical-article',
        'canonical_url' => 'https://example.com/original-article',
        'status' => ContentStatus::Published,
        'published_at' => now(),
    ]);

    $this->get('/blog/canonical-article')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->where('seo.canonical', 'https://example.com/original-article'));
});

it('renders blog and category metadata with collection structured data', function () {
    $category = ContentCategory::factory()->create(['name' => 'Guides', 'slug' => 'guides', 'description' => 'Practical walkthroughs.']);

    $this->get('/blog')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('content/blog')
        ->where('seo.canonical', url('/blog'))
        ->where('seo.jsonLd.2.@type', 'CollectionPage'));

    $this->get('/blog/categories/guides')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('content/category')
        ->where('seo.title', 'Guides | Benchly Labs')
        ->where('seo.description', 'Practical walkthroughs.')
        ->where('seo.canonical', url('/blog/categories/guides'))
        ->where('seo.jsonLd.2.@type', 'CollectionPage'));
});

it('marks article previews as noindex', function () {
    $article = Article::factory()->create();
    $admin = User::factory()->admin()->create();

    $this->actingAs($admin)->get(route('admin.content.articles.preview', $article))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('content/article')
            ->where('seo.robots', 'noindex, nofollow, noarchive'));
});

it('includes organization website and page structured data on the homepage', function () {
    $this->get('/')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->where('seo.jsonLd.0.@type', 'Organization')
        ->where('seo.jsonLd.1.@type', 'WebSite')
        ->where('seo.jsonLd.2.@type', 'WebPage'));
});

it('adds web application and breadcrumb structured data to a tool page', function () {
    $this->get('/workspace/merge')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->where('seo.jsonLd.2.@type', 'WebApplication')
        ->where('seo.jsonLd.2.name', 'Merge PDF')
        ->where('seo.jsonLd.3.@type', 'BreadcrumbList'));
});
