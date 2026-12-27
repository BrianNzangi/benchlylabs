<?php

use Inertia\Testing\AssertableInertia as Assert;

it('shares the main navigation with every public page', function () {
    $this->get('/')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('home')
        ->has('nav', 2)
        ->where('nav.0.id', 'pdf')
        ->where('nav.0.name', 'PDF Tools')
        ->where('nav.0.route', '/pdf')
        ->where('nav.0.description', 'Edit, convert, optimize, and secure PDF documents.')
        ->where('nav.1.id', 'documents')
        ->where('nav.1.name', 'Documents')
        ->where('nav.1.route', '/documents')
        ->where('nav.1.description', 'Create invoices, receipts and quotations as print-ready PDFs.')
        ->has('nav.1.groups', 1)
        ->where('nav.1.groups.0.name', 'Create')
        ->has('nav.1.groups.0.tools', 3)
        ->where('nav.1.groups.0.tools.0.name', 'Invoice Generator')
        ->where('nav.1.groups.0.tools.0.icon', 'FileText'));
});

it('groups the PDF navigation into six functional tool groups', function () {
    $this->get('/pdf')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->has('nav.0.groups', 6)
        ->where('nav.0.groups.0.id', 'organize')
        ->where('nav.0.groups.0.name', 'Organize')
        ->has('nav.0.groups.0.tools', 4)
        ->where('nav.0.groups.1.id', 'optimize')
        ->where('nav.0.groups.1.name', 'Optimize')
        ->has('nav.0.groups.1.tools', 1)
        ->where('nav.0.groups.2.id', 'convert')
        ->where('nav.0.groups.2.name', 'Convert')
        ->has('nav.0.groups.2.tools', 4)
        ->where('nav.0.groups.3.id', 'edit')
        ->where('nav.0.groups.3.name', 'Edit')
        ->has('nav.0.groups.3.tools', 4)
        ->where('nav.0.groups.4.id', 'security')
        ->where('nav.0.groups.4.name', 'Security')
        ->has('nav.0.groups.4.tools', 2)
        ->where('nav.0.groups.5.id', 'intelligence')
        ->where('nav.0.groups.5.name', 'Intelligence')
        ->has('nav.0.groups.5.tools', 1));
});

it('exposes the tool details needed by the megamenu', function () {
    $this->get('/')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->has('nav.0.groups.0.tools.0', fn (Assert $tool) => $tool
            ->where('id', 'merge-pdf')
            ->where('name', 'Merge PDF')
            ->where('route', '/pdf/merge')
            ->where('icon', 'Files')
            ->where('iconUrl', null)
            ->where('iconBackground', '#3B82F6')
            ->where('shortDescription', 'Combine PDFs into one document.')));
});

it('builds the megamenu from shared navigation with accessible triggers', function () {
    $source = file_get_contents(resource_path('js/components/navigation/mega-menu.tsx'));

    expect($source)
        ->toContain('aria-expanded', 'aria-controls', 'aria-haspopup', 'hidden={!isOpen}', 'createPortal', '{category.name}')
        ->toContain("NAV_TOOL_IDS = ['create-pdf', 'compress-pdf', 'merge-pdf']")
        ->toContain('MegaMenuPanel', 'category.groups.length > 1', 'max-w-7xl', 'max-w-2xl')
        ->not->toContain('MegaMenuFeaturedCard', 'FEATURED_TOOL_IDS', 'Other PDF tools', 'All PDF tools')
        ->not->toContain('max-h-[calc(100vh-7rem)]', 'overflow-y-auto', 'AI TOOLS');
});

it('renders category-aware megamenu panels with search, group filters and icon links', function () {
    $source = file_get_contents(resource_path('js/components/navigation/mega-menu-panel.tsx'));

    expect($source)
        ->toContain('Search ${category.name} tools', 'All tools', 'View all {category.name}', 'aria-pressed', 'aria-current', 'ToolIcon', 'icon={tool.icon}')
        ->toContain('Filter tools by group', 'category.groups', 'No tools match your search', 'Show all tools')
        ->toContain("category.id === 'pdf'", '/pages/choose-the-right-pdf-tool')
        ->not->toContain('Other PDF tools', 'All PDF tools', 'Most popular', "'AI'", "'NEW'");
});

it('adapts the megamenu grid to the number of groups in each category', function () {
    $source = file_get_contents(resource_path('js/components/navigation/mega-menu-panel.tsx'));

    expect($source)
        ->toContain('hasMultipleGroups ?', 'grid-cols-3', 'grid-cols-1');
});

it('uses brand color utilities instead of raw Tailwind blues in the header navigation', function () {
    $sources = collect([
        resource_path('js/components/navigation/mega-menu.tsx'),
        resource_path('js/components/navigation/mega-menu-panel.tsx'),
        resource_path('js/components/navigation/mobile-navigation.tsx'),
        resource_path('js/components/layout/header.tsx'),
    ])->map(fn (string $path): string => file_get_contents($path))->implode("\n");

    expect($sources)
        ->not->toContain('bg-blue-', 'text-blue-', 'border-blue-', 'outline-blue-', 'ring-blue-')
        ->toContain('text-brand-secondary');
});

it('renders a mobile accordion navigation without pricing or account links', function () {
    $source = file_get_contents(resource_path('js/components/navigation/mobile-navigation.tsx'));

    expect($source)
        ->toContain('aria-expanded', 'aria-controls', 'aria-label="Mobile navigation"')
        ->not->toContain('ToolIcon')
        ->not->toContain('Browse all')
        ->not->toContain('/pricing', '/login', '/register');
});
