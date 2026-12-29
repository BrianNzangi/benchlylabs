<?php

use Inertia\Testing\AssertableInertia as Assert;

it('renders the unified workspace at the workspace url from the shared directory contract', function () {
    $this->get('/workspace')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('tools/workspace/apps')
        ->where('seo.title', 'All Free PDF & Document Tools | Benchly Labs')
        ->where('seo.canonical', url('/workspace'))
        ->has('groups', 6)
        ->has('categories', 2)
        ->where('categories.0.id', 'pdf')
        ->where('categories.0.name', 'PDF Tools')
        ->has('categories.0.tools', 16)
        ->where('categories.1.id', 'documents')
        ->where('categories.1.name', 'Documents')
        ->has('categories.1.tools', 3)
        ->where('groups.5.id', 'documents')
        ->where('groups.5.name', 'Create documents')
        ->where('groups.5.tools', fn ($tools): bool => $tools->pluck('id')->all() === ['invoice-generator', 'receipt-generator', 'quotation-generator'])
        ->has('fileActionManifest.pdf.groups')
        ->missing('category')
        ->missing('otherCategories')
        ->where('ads.placements.category-inline.min_height', 90)
        ->where('ads.placements.homepage-inline.min_height', 90));
});

it('renders the unified workspace page instead of a category directory at the workspace url', function () {
    $source = file_get_contents(resource_path('js/pages/tools/workspace/apps.tsx'));
    $controller = file_get_contents(app_path('Http/Controllers/PublicPageController.php'));

    expect($source)
        ->toContain('ToolAppsRail', 'ToolAppsSidebar', 'ToolAppsWorkspace', 'useToolApps(null, groups.flatMap(group => group.tools))', 'data-tool-apps-page', 'fileActionManifest', 'manifest={fileActionManifest}')
        ->toContain('SidebarLeft', 'sidebarOpen', 'toggleSidebar', 'drawer', 'onRequestClose={closeSidebar}', 'aria-controls="tool-apps-sidebar"', "matchMedia('(min-width: 1024px)')", 'fixed inset-0 top-12')
        ->not->toContain('ToolCatalog', 'Breadcrumbs', 'category-inline', 'Browse PDF tools')
        ->and($controller)
        ->toContain("Inertia::render('tools/workspace/apps'")
        ->not->toContain('return $this->categoryPage(ToolCategory::Pdf);');
});

it('groups PDF tools by task in deterministic order without duplicates', function () {
    $this->get('/workspace')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->has('groups', 6)
        ->where('groups.0.id', 'convert')
        ->where('groups.0.name', 'Convert')
        ->where('groups.0.tools', fn ($tools): bool => $tools->pluck('id')->all() === [
            'pdf-to-jpg', 'jpg-to-pdf', 'pdf-to-word', 'word-to-pdf',
        ])
        ->where('groups.1.id', 'edit')
        ->where('groups.1.name', 'Edit')
        ->where('groups.1.tools', fn ($tools): bool => $tools->pluck('id')->all() === [
            'merge-pdf', 'split-pdf', 'rotate-pdf', 'delete-pdf-pages', 'pdf-page-numbers', 'pdf-watermark', 'create-pdf',
        ])
        ->where('groups.2.id', 'optimize')
        ->where('groups.2.name', 'Compress and optimize')
        ->where('groups.2.tools', fn ($tools): bool => $tools->pluck('id')->all() === ['compress-pdf'])
        ->where('groups.3.id', 'security')
        ->where('groups.3.name', 'Protect')
        ->where('groups.3.tools', fn ($tools): bool => $tools->pluck('id')->all() === ['protect-pdf', 'unlock-pdf'])
        ->where('groups.4.id', 'extract')
        ->where('groups.4.name', 'Extract')
        ->where('groups.4.tools', fn ($tools): bool => $tools->pluck('id')->all() === ['ocr-pdf', 'extract-pdf-pages'])
        ->where('groups.5.id', 'documents')
        ->where('groups.5.name', 'Create documents')
        ->where('groups.5.tools', fn ($tools): bool => $tools->pluck('id')->all() === ['invoice-generator', 'receipt-generator', 'quotation-generator']));
});

it('sends only public discovery fields for category tool cards', function () {
    $this->get('/workspace')->assertOk()->assertInertia(fn (Assert $page) => $page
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
