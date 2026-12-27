<?php

use Inertia\Testing\AssertableInertia as Assert;

it('renders the apps workspace at the PDF url from the shared directory contract', function () {
    $this->get('/pdf')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('tools/pdf/apps')
        ->where('seo.title', 'PDF Tools | Benchly Labs')
        ->where('seo.canonical', url('/pdf'))
        ->has('groups', 6)
        ->has('fileActionManifest.pdf.groups')
        ->missing('category')
        ->missing('otherCategories')
        ->where('ads.placements.category-inline.min_height', 90)
        ->where('ads.placements.homepage-inline.min_height', 90));
});

it('renders the apps workspace page instead of the category directory at the PDF url', function () {
    $source = file_get_contents(resource_path('js/pages/tools/pdf/apps.tsx'));
    $controller = file_get_contents(app_path('Http/Controllers/PublicPageController.php'));

    expect($source)
        ->toContain('ToolAppsRail', 'ToolAppsSidebar', 'ToolAppsWorkspace', 'useToolApps(null, groups.flatMap(group => group.tools))', 'data-tool-apps-page', 'fileActionManifest', 'manifest={fileActionManifest}')
        ->not->toContain('ToolCatalog', 'Breadcrumbs', 'category-inline', 'Browse PDF tools')
        ->and($controller)
        ->toContain("Inertia::render('tools/pdf/apps'")
        ->not->toContain('return $this->categoryPage(ToolCategory::Pdf);');
});

it('groups PDF tools by function in deterministic order without duplicates', function () {
    $this->get('/pdf')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->has('groups', 6)
        ->where('groups.0.id', 'organize')
        ->where('groups.0.name', 'Organize')
        ->where('groups.0.tools', fn ($tools): bool => $tools->pluck('id')->all() === [
            'merge-pdf', 'split-pdf', 'extract-pdf-pages', 'delete-pdf-pages',
        ])
        ->where('groups.1.id', 'optimize')
        ->where('groups.1.name', 'Optimize')
        ->where('groups.1.tools', fn ($tools): bool => $tools->pluck('id')->all() === ['compress-pdf'])
        ->where('groups.2.id', 'convert')
        ->where('groups.2.name', 'Convert')
        ->where('groups.2.tools', fn ($tools): bool => $tools->pluck('id')->all() === [
            'pdf-to-jpg', 'jpg-to-pdf', 'pdf-to-word', 'word-to-pdf',
        ])
        ->where('groups.3.id', 'edit')
        ->where('groups.3.name', 'Edit')
        ->where('groups.3.tools', fn ($tools): bool => $tools->pluck('id')->all() === [
            'rotate-pdf', 'pdf-page-numbers', 'pdf-watermark', 'create-pdf',
        ])
        ->where('groups.4.id', 'security')
        ->where('groups.4.name', 'Security')
        ->where('groups.4.tools', fn ($tools): bool => $tools->pluck('id')->all() === ['protect-pdf', 'unlock-pdf'])
        ->where('groups.5.id', 'intelligence')
        ->where('groups.5.name', 'Intelligence')
        ->where('groups.5.tools', fn ($tools): bool => $tools->pluck('id')->all() === ['ocr-pdf']));
});

it('sends only public discovery fields for category tool cards', function () {
    $this->get('/pdf')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->has('groups.0.tools.0', fn (Assert $tool) => $tool
            ->hasAll('id', 'name', 'route', 'shortDescription', 'icon', 'iconUrl', 'iconBackground', 'artworkUrl', 'artworkIsCustom', 'artworkAlt')
            ->missing('processing')
            ->missing('featured')
            ->missing('keywords')
            ->missing('discoveryGroup')
            ->missing('functionGroup')));
});

it('does not advertise deferred tools or directory controls that are not implemented', function () {
    $source = file_get_contents(resource_path('js/pages/tools/category.tsx'));
    $controller = file_get_contents(app_path('Http/Controllers/PublicPageController.php'));

    expect($source)
        ->toContain('Breadcrumbs', 'category-inline', 'ToolCatalog')
        ->not->toContain('Search tools', 'Sort tools')
        ->and($controller)
        ->not->toContain('JWT Decoder', 'Random String Generator', 'Lorem Ipsum Generator', 'Image Metadata Viewer', 'Find & Replace');
});

it('places the horizontal advertisement before the category tools', function () {
    $source = file_get_contents(resource_path('js/pages/tools/category.tsx'));

    expect(strpos($source, '<AdSlot placement="category-inline"'))
        ->toBeLessThan(strpos($source, '{hasTools ?'));
});
