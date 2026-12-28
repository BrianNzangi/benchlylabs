<?php

use App\Enums\ContentStatus;
use App\Models\Article;
use App\Models\ContentCategory;
use App\Models\Page;
use App\Support\Tools\ToolRegistry;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Support\Facades\Http;

uses(LazilyRefreshDatabase::class);

it('serves robots rules that explicitly allow AI search and training crawlers', function () {
    $response = $this->get('/robots.txt');

    $response->assertOk()->assertHeader('Content-Type', 'text/plain; charset=UTF-8')
        ->assertSee('User-agent: OAI-SearchBot', false)
        ->assertSee('User-agent: ChatGPT-User', false)
        ->assertSee('User-agent: Claude-SearchBot', false)
        ->assertSee('User-agent: PerplexityBot', false)
        ->assertSee('User-agent: GPTBot', false)
        ->assertSee('User-agent: Google-Extended', false)
        ->assertSee('Sitemap: '.url('/sitemap.xml'), false)
        ->assertSee('Disallow: /admin', false);
});

it('disallows AI training crawlers when the policy is disabled', function () {
    config()->set('seo.allow_ai_training', false);

    $this->get('/robots.txt')
        ->assertOk()
        ->assertSee("User-agent: meta-externalagent\nDisallow: /", false)
        ->assertSee("User-agent: OAI-SearchBot\nUser-agent: ChatGPT-User", false)
        ->assertSee("User-agent: Perplexity-User\nAllow: /", false);
});

it('lists every enabled tool and public content in llms.txt', function () {
    $published = Article::factory()->create([
        'title' => 'How to merge PDFs safely',
        'slug' => 'merge-pdfs-safely',
        'excerpt' => 'A short guide to merging documents.',
        'status' => ContentStatus::Published,
        'published_at' => now(),
    ]);
    $draft = Article::factory()->create(['title' => 'Unpublished draft', 'status' => ContentStatus::Draft]);
    Page::factory()->create(['title' => 'About Benchly Labs', 'slug' => 'about', 'status' => ContentStatus::Published, 'published_at' => now()]);

    $response = $this->get('/llms.txt');

    $response->assertOk()->assertHeader('Content-Type', 'text/plain; charset=UTF-8');

    $body = $response->getContent();

    expect($body)->toStartWith('# Benchly Labs')
        ->and($body)->toContain('## PDF Tools')
        ->and($body)->toContain(url('/blog/'.$published->slug))
        ->and($body)->toContain($published->title)
        ->and($body)->toContain(url('/about'))
        ->and($body)->toContain('- [About](')
        ->and($body)->not->toContain($draft->title)
        ->and($body)->not->toContain('/admin');

    foreach (app(ToolRegistry::class)->enabled() as $tool) {
        expect($body)->toContain(url($tool->route()));
    }
});

it('renders a sitemap with tools, guides, pages, categories and lastmod values', function () {
    $category = ContentCategory::factory()->create(['slug' => 'guides']);
    $article = Article::factory()->create([
        'title' => 'Published guide',
        'slug' => 'published-guide',
        'category_id' => $category->id,
        'status' => ContentStatus::Published,
        'published_at' => now(),
    ]);
    $page = Page::factory()->create(['slug' => 'how-it-works', 'status' => ContentStatus::Published, 'published_at' => now()]);
    Page::factory()->create(['slug' => 'about', 'status' => ContentStatus::Published, 'published_at' => now()]);

    $response = $this->get('/sitemap.xml');

    $response->assertOk()->assertHeader('Content-Type', 'application/xml; charset=UTF-8');

    $xml = simplexml_load_string($response->getContent());

    expect($xml)->not->toBeFalse();

    $xml->registerXPathNamespace('sitemap', 'http://www.sitemaps.org/schemas/sitemap/0.9');
    $locations = collect($xml->xpath('//sitemap:url'))->map(fn ($url): string => (string) $url->loc);

    expect($locations)->toContain(url('/'))
        ->toContain(url('/workspace'))
        ->toContain(url('/blog'))
        ->toContain(url('/blog/'.$article->slug))
        ->toContain(url('/blog/categories/'.$category->slug))
        ->toContain(url('/pages/'.$page->slug))
        ->toContain(url('/about'))
        ->toContain(url('/workspace/merge'))
        ->not->toContain(url('/pdf'))
        ->not->toContain(url('/documents'));

    $response->assertSee('<lastmod>', false);
});

it('does not ship a static robots file that shadows the route', function () {
    expect(public_path('robots.txt'))->not->toBeFile();
});

it('fails the audit when crawlers receive client-rendered pages only', function () {
    Http::fake(['*' => Http::response('<html><div id="app"></div></html>', 200)]);

    $this->artisan('seo:audit', ['--url' => 'https://example.test'])->assertFailed();
});

it('passes the audit when server-rendered pages and discovery files are present', function () {
    Http::fake(function ($request) {
        $body = match (parse_url($request->url(), PHP_URL_PATH)) {
            '/robots.txt' => 'User-agent: OAI-SearchBot'."\n".'Sitemap: https://example.test/sitemap.xml',
            '/llms.txt' => '# Benchly Labs'."\n\n".'## PDF Tools',
            '/sitemap.xml' => '<urlset><loc>https://example.test/workspace/merge</loc></urlset>',
            '/workspace/merge' => '<div data-server-rendered="true">How to merge PDFs</div><script type="application/ld+json">{"@type":"FAQPage"}</script>',
            '/workspace/compress' => '<div data-server-rendered="true">How to compress a PDF</div>',
            '/workspace' => '<div data-server-rendered="true">What do you want to work on?</div>',
            default => '<div data-server-rendered="true">All your PDF tools in one place</div>',
        };

        return Http::response($body, 200);
    });

    $this->artisan('seo:audit', ['--url' => 'https://example.test'])->assertSuccessful();
});
