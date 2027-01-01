<?php

use App\Support\Seo\CanonicalUrl;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Http\Request;
use Inertia\Testing\AssertableInertia as Assert;

uses(LazilyRefreshDatabase::class);

beforeEach(function () {
    Request::setTrustedHosts([]);
    config()->set('app.url', 'https://benchlylabs.com');
    config()->set('seo.canonical_url', 'https://benchlylabs.com');
});

it('redirects www requests to the canonical apex host and preserves the query string', function () {
    $this->get('https://www.benchlylabs.com/about?ref=test')
        ->assertStatus(301)
        ->assertRedirect('https://benchlylabs.com/about?ref=test');

    $this->get('https://www.benchlylabs.com/sitemap.xml')
        ->assertStatus(301)
        ->assertRedirect('https://benchlylabs.com/sitemap.xml');
});

it('redirects index.php and trailing-slash variants to one canonical path', function () {
    $this->get('https://benchlylabs.com/index.php/blog')
        ->assertStatus(301)
        ->assertRedirect('https://benchlylabs.com/blog');

    $this->get('https://benchlylabs.com/index.php')
        ->assertStatus(301)
        ->assertRedirect('https://benchlylabs.com');

    $this->get('https://benchlylabs.com/blog/?page=2')
        ->assertStatus(301)
        ->assertRedirect('https://benchlylabs.com/blog?page=2');
});

it('emits canonical metadata on the configured apex origin', function () {
    $this->get('https://benchlylabs.com/blog')
        ->assertOk()
        ->assertSee('<link rel="canonical" href="https://benchlylabs.com/blog">', false)
        ->assertInertia(fn (Assert $page) => $page
            ->component('content/blog')
            ->where('seo.canonical', 'https://benchlylabs.com/blog')
            ->where('seo.openGraph.url', 'https://benchlylabs.com/blog'));
});

it('builds discovery files from the canonical origin', function () {
    $this->get('https://benchlylabs.com/robots.txt')
        ->assertOk()
        ->assertSee('Sitemap: https://benchlylabs.com/sitemap.xml', false);

    $this->get('https://benchlylabs.com/sitemap.xml')
        ->assertOk()
        ->assertSee('<loc>https://benchlylabs.com</loc>', false)
        ->assertSee('<loc>https://benchlylabs.com/workspace</loc>', false)
        ->assertDontSee('www.benchlylabs.com', false);

    $this->get('https://benchlylabs.com/llms.txt')
        ->assertOk()
        ->assertSee('https://benchlylabs.com/workspace', false)
        ->assertDontSee('www.benchlylabs.com', false);
});

it('leaves the health endpoint reachable regardless of host', function () {
    $this->get('http://127.0.0.1/up')->assertOk();
});

it('generates paths from the configured canonical origin', function () {
    expect(CanonicalUrl::to('/'))->toBe('https://benchlylabs.com')
        ->and(CanonicalUrl::to('/workspace/merge'))->toBe('https://benchlylabs.com/workspace/merge');
});
