<?php

use Database\Seeders\GuidePageSeeder;
use Database\Seeders\LegalPageSeeder;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(LazilyRefreshDatabase::class);

it('serves the PDF tool guide with canonical metadata and links to the tools', function () {
    $this->seed(GuidePageSeeder::class);

    $this->get('/pages/choose-the-right-pdf-tool')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('content/page')
        ->where('page.slug', 'choose-the-right-pdf-tool')
        ->where('seo.canonical', url('/pages/choose-the-right-pdf-tool'))
        ->where('seo.title', 'Which Free PDF Tool Do I Need? | Benchly Labs')
        ->where('seo.jsonLd.2.@type', 'WebPage')
        ->where('page.body_html', fn (string $html): bool => str_contains($html, '/workspace/merge')
            && str_contains($html, '/workspace/compress')
            && str_contains($html, '/workspace/ocr')));
});

it('lists the guide under guides and keeps legal pages under policies in llms.txt', function () {
    $this->seed(GuidePageSeeder::class);
    $this->seed(LegalPageSeeder::class);

    $body = $this->get('/llms.txt')->getContent();

    expect($body)->toContain('## Guides')
        ->toContain('- [Which free PDF tool do I need?]('.url('/pages/choose-the-right-pdf-tool'))
        ->toContain('## Policies')
        ->toContain('- [Privacy policy]('.url('/pages/privacy-policy'))
        ->toContain('- [Terms of use]('.url('/pages/terms-of-use'));
});

it('links the guide from the public navigation, footer and PDF catalog', function () {
    $sources = [
        resource_path('js/components/navigation/mega-menu-panel.tsx'),
        resource_path('js/components/navigation/mobile-navigation.tsx'),
        resource_path('js/components/layout/footer.tsx'),
        resource_path('js/pages/tools/category.tsx'),
    ];

    foreach ($sources as $source) {
        expect(file_get_contents($source))->toContain('/pages/choose-the-right-pdf-tool');
    }
});

it('omits legacy supporting FAQ blocks from tool pages', function () {
    expect(file_exists(resource_path('js/components/tools/tool-supporting-content.tsx')))->toBeFalse();

    $pages = glob(resource_path('js/pages/tools/pdf/*.tsx'));

    expect($pages)->not->toBeEmpty();

    foreach ($pages as $file) {
        expect(file_get_contents($file))->not->toMatch('/ToolFaq|MergeSupportingContent/');
    }
});
