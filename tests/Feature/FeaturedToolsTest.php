<?php

use Inertia\Testing\AssertableInertia as Assert;

it('renders thirteen featured tools grouped by task on the homepage', function () {
    $this->get('/')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('home')
        ->has('toolGroups', 5)
        ->where('toolGroups', fn ($groups): bool => collect($groups)->sum(fn (array $group): int => count($group['tools'])) === 13)
        ->where('toolGroups.0.id', 'convert')
        ->where('toolGroups.0.tools', fn ($tools): bool => $tools->pluck('id')->all() === ['pdf-to-jpg', 'jpg-to-pdf', 'pdf-to-word'])
        ->where('toolGroups.1.id', 'edit')
        ->where('toolGroups.1.tools', fn ($tools): bool => $tools->pluck('id')->all() === ['merge-pdf', 'split-pdf', 'rotate-pdf', 'delete-pdf-pages', 'create-pdf'])
        ->where('toolGroups.2.id', 'optimize')
        ->where('toolGroups.2.tools', fn ($tools): bool => $tools->pluck('id')->all() === ['compress-pdf'])
        ->where('toolGroups.3.id', 'security')
        ->where('toolGroups.3.tools', fn ($tools): bool => $tools->pluck('id')->all() === ['protect-pdf', 'unlock-pdf'])
        ->where('toolGroups.4.id', 'extract')
        ->where('toolGroups.4.tools', fn ($tools): bool => $tools->pluck('id')->all() === ['ocr-pdf', 'extract-pdf-pages']));
});

it('sends only public discovery fields for featured tools', function () {
    $this->get('/')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->has('toolGroups.0.tools.0', fn (Assert $tool) => $tool
            ->hasAll('id', 'name', 'route', 'shortDescription', 'icon', 'iconUrl', 'iconBackground', 'artworkUrl', 'artworkIsCustom', 'artworkAlt')
            ->missing('processing')
            ->missing('featured')
            ->missing('keywords')
            ->missing('functionGroup'))
        ->where('toolGroups', function ($groups): bool {
            $ids = collect($groups)->flatMap(fn (array $group): array => $group['tools'])->pluck('id');

            return ! $ids->contains('word-to-pdf') && ! $ids->contains('pdf-page-numbers') && ! $ids->contains('pdf-watermark');
        }));
});

it('splits the featured tools around the dedicated homepage advertisement', function () {
    $this->get('/')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->where('ads.placements.homepage-tools.min_height', 90));

    $source = file_get_contents(resource_path('js/components/home/featured-tools.tsx'));

    expect($source)
        ->toContain('TOOLS_BEFORE_AD = 8', 'MAX_TAB_TOOLS = 8', 'MAX_ALL_TOOLS = 12', 'slice(0, MAX_ALL_TOOLS)', 'placement="homepage-tools"', 'href="/workspace"')
        ->not->toContain('Most Popular', 'Most Used')
        ->and(strpos($source, '{visibleTools.map'))->toBeLessThan(strpos($source, '<AdSlot'))
        ->and(strpos($source, '<AdSlot'))->toBeLessThan(strpos($source, '{remainingTools.map'));
});

it('renders all featured tools in one grid so rows keep consistent spacing', function () {
    $source = file_get_contents(resource_path('js/components/home/featured-tools.tsx'));

    expect($source)
        ->toContain('className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"')
        ->toContain('className="col-span-full [&>aside]:my-0"')
        ->not->toContain('{remainingTools.length > 0 && <>');
});

it('renders the featured tools section after the primary tool workspace', function () {
    $home = file_get_contents(resource_path('js/pages/home.tsx'));

    expect($home)
        ->toContain('FeaturedTools', 'toolGroups', 'SiteFeatures')
        ->and(strpos($home, '</section>'))->toBeLessThan(strpos($home, '<FeaturedTools'));
});
