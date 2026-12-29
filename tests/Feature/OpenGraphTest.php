<?php

use Inertia\Testing\AssertableInertia as Assert;

it('renders open graph and twitter metadata for shared links', function () {
    $image = url('/brand/benchly-labs-og.png');

    $this->get('/')
        ->assertOk()
        ->assertSee('<title>Benchly Labs | Free PDF &amp; Document Tools Online</title>', false)
        ->assertSee('<meta property="og:title" content="Benchly Labs | Free PDF &amp; Document Tools Online">', false)
        ->assertSee('<meta property="og:image" content="'.$image.'">', false)
        ->assertSee('<meta property="og:image:width" content="1200">', false)
        ->assertSee('<meta property="og:image:height" content="630">', false)
        ->assertSee('<meta name="twitter:card" content="summary_large_image">', false)
        ->assertSee('<meta name="twitter:image" content="'.$image.'">', false)
        ->assertInertia(fn (Assert $page) => $page
            ->where('seo.openGraph.image', $image));
});

it('shares the open graph image from pages with seo metadata', function () {
    $image = url('/brand/benchly-labs-og.png');

    foreach (['/workspace', '/contact', '/workspace/merge'] as $path) {
        $this->get($path)
            ->assertOk()
            ->assertSee('<meta property="og:image" content="'.$image.'">', false)
            ->assertInertia(fn (Assert $page) => $page
                ->where('seo.openGraph.image', $image));
    }
});

it('ships a 1200 by 630 open graph png', function () {
    $path = public_path('brand/benchly-labs-og.png');

    expect(file_exists($path))->toBeTrue();

    $size = getimagesize($path);

    expect($size)->not->toBeFalse()
        ->and($size[0])->toBe(1200)
        ->and($size[1])->toBe(630)
        ->and($size['mime'])->toBe('image/png');
});
