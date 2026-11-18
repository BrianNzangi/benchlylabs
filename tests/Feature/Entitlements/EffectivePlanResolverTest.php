<?php

use App\Enums\EntitlementKey;
use App\Enums\PlanCode;
use App\Models\User;
use App\Models\UserPlanGrant;
use App\Services\Entitlements\EffectivePlanResolver;
use App\Services\Entitlements\EntitlementService;
use Carbon\CarbonImmutable;

test('anonymous and registered users without active grants resolve to Free', function () {
    $resolver = app(EffectivePlanResolver::class);
    $user = User::factory()->create();

    expect($resolver->resolve(null)->code())->toBe(PlanCode::Free)
        ->and($resolver->resolve($user)->code())->toBe(PlanCode::Free);
});

test('active and indefinite grants resolve to Pro with deterministic expiration', function () {
    $user = User::factory()->create();
    $latestExpiration = now('UTC')->addMonth()->floorSecond();
    $earlier = UserPlanGrant::factory()->for($user)->create(['expires_at' => now('UTC')->addWeek()]);
    UserPlanGrant::factory()->for($user)->create(['expires_at' => $latestExpiration]);

    $effective = app(EffectivePlanResolver::class)->resolve($user);

    expect($effective->code())->toBe(PlanCode::Pro)
        ->and($effective->expiresAt?->equalTo($latestExpiration))->toBeTrue();

    UserPlanGrant::factory()->for($user)->indefinite()->create();

    expect(app(EffectivePlanResolver::class)->resolve($user)->expiresAt)->toBeNull();
    $this->assertModelExists($earlier);
});

test('future expired and revoked grants safely fall back to Free', function (string $state) {
    $user = User::factory()->create();
    UserPlanGrant::factory()->for($user)->{$state}()->create();

    expect(app(EffectivePlanResolver::class)->resolve($user)->code())->toBe(PlanCode::Free);
})->with(['future', 'expired', 'revoked']);

test('a grant expires exactly at its expiration boundary', function () {
    $at = CarbonImmutable::parse('2026-10-10 12:00:00', 'UTC');
    $user = User::factory()->create();
    UserPlanGrant::factory()->for($user)->create([
        'starts_at' => $at->subDay(),
        'expires_at' => $at,
    ]);

    expect(app(EffectivePlanResolver::class)->resolve($user, $at->subSecond())->code())->toBe(PlanCode::Pro)
        ->and(app(EffectivePlanResolver::class)->resolve($user, $at)->code())->toBe(PlanCode::Free);
});

test('entitlement service grants public access to everyone and premium access only to active Pro users', function () {
    $freeUser = User::factory()->create();
    $proUser = User::factory()->create();
    UserPlanGrant::factory()->for($proUser)->create();
    $service = app(EntitlementService::class);

    expect($service->can(null, EntitlementKey::PublicToolsAccess))->toBeTrue()
        ->and($service->can($freeUser, EntitlementKey::PublicToolsAccess))->toBeTrue()
        ->and($service->can($freeUser, EntitlementKey::PremiumToolsAccess))->toBeFalse()
        ->and($service->can($proUser, EntitlementKey::PremiumToolsAccess))->toBeTrue()
        ->and($service->isAdFree($proUser))->toBeTrue();
});
