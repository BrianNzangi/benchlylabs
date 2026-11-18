<?php

use App\Models\User;
use App\Models\UserPlanGrant;
use App\Support\Tools\ToolRegistry;

test('all registered public tools remain available to guests and signed-in administrators', function (string $visitor) {
    if ($visitor !== 'guest') {
        $user = User::factory()->admin()->create();

        if ($visitor === 'pro') {
            UserPlanGrant::factory()->for($user)->create();
        }

        $this->actingAs($user);
    }

    app(ToolRegistry::class)->enabled()->each(function ($tool): void {
        $this->get($tool->route())->assertOk();
    });
})->with(['guest', 'admin', 'pro']);

test('public PDF processing routes remain outside authentication middleware', function () {
    $routes = collect(app('router')->getRoutes()->getRoutes())
        ->filter(fn ($route): bool => in_array('POST', $route->methods(), true))
        ->filter(fn ($route): bool => str_starts_with($route->uri(), 'pdf/'));

    expect($routes)->not->toBeEmpty()
        ->and($routes->every(fn ($route): bool => ! in_array('auth', $route->gatherMiddleware(), true)))->toBeTrue()
        ->and(collect(app('router')->getRoutes()->getRoutes())->pluck('uri')->filter(fn (string $uri): bool => str_starts_with($uri, 'image') || str_starts_with($uri, 'text') || str_starts_with($uri, 'developer') || str_starts_with($uri, 'generators')))
        ->toHaveCount(4);
});
