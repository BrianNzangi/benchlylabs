<?php

it('generates a valid registry-backed sitemap', function () {
    $response = $this->get('/sitemap.xml')->assertOk()->assertHeader('Content-Type', 'application/xml; charset=UTF-8');
    $xml = simplexml_load_string($response->getContent());
    expect($xml)->not->toBeFalse();
    $response->assertSee(url('/'), false)->assertSee(url('/workspace'), false)->assertSee(url('/workspace/merge'), false)->assertSee(url('/workspace/create'), false)->assertSee(url('/contact'), false)->assertDontSee(url('/pdf'), false)->assertDontSee(url('/documents'), false)
        ->assertDontSee('/pricing', false)->assertDontSee('/image', false)->assertDontSee('/generators', false);
});

it('configures private tool storage', function () {
    expect(config('filesystems.disks.tools.visibility'))->toBe('private')
        ->and(config('filesystems.disks.tools.serve'))->toBeFalse()
        ->and(str_replace('\\', '/', config('filesystems.disks.tools.root')))->toEndWith('storage/app/private/tools');
});

it('defines all advertising placements and supports disabled advertising', function () {
    expect(config('advertising.enabled'))->toBeFalse()
        ->and(array_keys(config('advertising.placements')))->toEqualCanonicalizing(['homepage-inline', 'homepage-tools', 'category-inline', 'tool-top', 'tool-left', 'tool-right', 'tool-result', 'tool-interstitial', 'content-inline']);
});

it('provides the unified public UI foundation', function () {
    $root = resource_path('js');

    expect(file_get_contents($root.'/components/layout/site-container.tsx'))
        ->toContain('max-w-7xl', 'px-4', 'sm:px-6', 'lg:px-8', "size === 'narrow'")
        ->and(file_get_contents($root.'/components/ads/ad-rail-layout.tsx'))
        ->toContain('tool-left', 'tool-right', '2xl:grid-cols')
        ->and(file_get_contents($root.'/components/tools/tool-page-shell.tsx'))
        ->toContain('SiteContainer', 'Breadcrumbs', 'tool-top', 'AdRailLayout')
        ->and(file_get_contents($root.'/components/layout/header.tsx'))
        ->toContain('aria-controls="mobile-navigation"', "event.key === 'Escape'")
        ->and(file_get_contents($root.'/components/layout/footer.tsx'))
        ->toContain('props.nav', 'category.groups', '/pages/terms-of-use', '/pages/privacy-policy')
        ->not->toContain('/pricing', '/image', '/text', '/developer', '/generators');
});
