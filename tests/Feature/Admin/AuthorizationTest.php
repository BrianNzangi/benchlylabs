<?php

use App\Http\Middleware\HandleInertiaRequests;
use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Http\Request;
use Inertia\Testing\AssertableInertia as Assert;

uses(LazilyRefreshDatabase::class);

it('redirects anonymous visitors to the administrator login', function () {
    $this->get('/admin')->assertRedirect(route('admin.login'));
});

it('redirects anonymous inertia requests without exposing administrator props', function () {
    $this->get('/admin', ['X-Inertia' => 'true'])
        ->assertRedirect(route('admin.login'))
        ->assertSessionMissing('admin');
});

it('forbids authenticated users without administrator access', function () {
    $user = User::factory()->create();

    $this->actingAs($user)->get('/admin')->assertForbidden();
});

it('forbids non-administrator inertia requests', function () {
    $user = User::factory()->create();
    $version = app(HandleInertiaRequests::class)->version(Request::create('/admin'));

    $this->actingAs($user)
        ->get('/admin', ['X-Inertia' => 'true', 'X-Inertia-Version' => $version])
        ->assertForbidden();
});

it('renders the overview for administrators with only safe identity props', function () {
    $admin = User::factory()->admin()->create();

    $response = $this->actingAs($admin)->get('/admin');

    $response->assertOk()
        ->assertHeader('Cache-Control', 'max-age=0, no-store, private')
        ->assertHeader('X-Robots-Tag', 'noindex, nofollow, noarchive')
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/overview')
            ->where('admin.id', $admin->id)
            ->where('admin.name', $admin->name)
            ->where('admin.email', $admin->email)
            ->where('admin.is_admin', true)
            ->missing('admin.password')
            ->missing('admin.remember_token'));
});

it('protects missing routes inside the administrator namespace', function () {
    $this->get('/admin/not-a-real-page')->assertRedirect(route('admin.login'));

    $admin = User::factory()->admin()->create();

    $this->actingAs($admin)->get('/admin/not-a-real-page')->assertNotFound();
});

it('does not expose administrator identity on public inertia pages', function () {
    $admin = User::factory()->admin()->create();

    $this->actingAs($admin)->get('/')
        ->assertInertia(fn (Assert $page) => $page->missing('admin'));
});

it('applies the centralized authorization boundary to protected administrator routes', function () {
    $route = app('router')->getRoutes()->getByName('admin.overview');

    expect($route)->not->toBeNull()
        ->and($route->gatherMiddleware())->toContain('auth', 'admin', 'admin.cache');
});
