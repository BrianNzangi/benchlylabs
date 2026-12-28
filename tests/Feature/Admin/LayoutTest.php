<?php

use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;

uses(LazilyRefreshDatabase::class);

it('provides the administrator shell without advertising or invented metrics', function () {
    $admin = User::factory()->admin()->create();

    $this->actingAs($admin)->get('/admin')
        ->assertInertia(fn ($page) => $page->component('admin/overview'));

    $layout = file_get_contents(resource_path('js/layouts/admin-layout.tsx'));
    $accountMenu = file_get_contents(resource_path('js/components/admin/admin-account-menu.tsx'));
    $overview = file_get_contents(resource_path('js/pages/admin/overview.tsx'));

    expect($layout)
        ->toContain('AdminNavigation', 'AdminAccountMenu', 'admin-mobile-navigation', 'admin-shell', 'bg-[var(--admin-bg)]')
        ->not->toContain('AdSlot', 'homepage-inline', 'tool-top', 'bg-slate-50')
        ->and($accountMenu)->toContain('Log out');

    expect($overview)
        ->toContain('Overview', 'Tool operations', 'Content pipeline', 'Recent content')
        ->not->toContain('Administrative workspace', 'Open public platform');

    expect($overview)
        ->not->toContain('Visitors', 'Revenue', 'Subscribers', 'Conversion rate', 'System health');
});

it('uses typed functional navigation destinations with active-route state', function () {
    $navigation = file_get_contents(resource_path('js/components/admin/admin-navigation.tsx'));

    expect($navigation)
        ->toContain("label: 'Overview'", "href: '/admin'", "label: 'Analytics'", "href: '/admin/analytics'", "aria-current={isActive ? 'page' : undefined}")
        ->not->toContain("href: '/admin/users'", "href: '/admin/settings'");
});

it('keeps administrator urls out of the public sitemap', function () {
    $this->get('/sitemap.xml')
        ->assertOk()
        ->assertDontSee('/admin', false);
});

it('keeps the public homepage and PDF directory operational', function (string $url) {
    $this->get($url)->assertOk();
})->with([
    'homepage' => ['/'],
    'workspace' => ['/workspace'],
]);
