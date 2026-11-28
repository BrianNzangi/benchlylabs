<?php

use Database\Seeders\GuidePageSeeder;
use Database\Seeders\LegalPageSeeder;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(LazilyRefreshDatabase::class);

it('serves the PDF tool guide with canonical metadata and links to the tools', function () {
    $this->seed(GuidePageSeeder::class);

    $response = $this->get('/pages/choose-the-right-pdf-tool');

    $response->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('content/page')
        ->where('page.slug', 'choose-the-right-pdf-tool')
        ->where('seo.canonical', url('/pages/choose-the-right-pdf-tool'))
        ->where('seo.title', 'Which Free PDF Tool Do I Need? | Benchly Labs')
        ->where('seo.jsonLd.2.@type', 'WebPage'));

    $response->assertSee('/pdf/merge', false)
        ->assertSee('/pdf/compress', false)
        ->assertSee('/pdf/ocr', false);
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

it('renders FAQ structured data from the shared FAQ component on every tool page', function () {
    $component = file_get_contents(resource_path('js/components/tools/tool-supporting-content.tsx'));

    expect($component)->toContain("'@type': 'FAQPage'", 'dangerouslySetInnerHTML');

    $pages = glob(resource_path('js/pages/tools/pdf/*.tsx'));

    expect($pages)->not->toBeEmpty();

    foreach ($pages as $file) {
        expect(file_get_contents($file))->toMatch('/ToolFaq|MergeSupportingContent/');
    }
});
