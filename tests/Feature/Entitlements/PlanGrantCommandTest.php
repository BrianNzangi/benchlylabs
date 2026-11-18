<?php

use App\Enums\PlanCode;
use App\Models\User;

test('grant command requires deliberate expiration semantics and a known user', function () {
    $user = User::factory()->create(['email' => 'member@example.com']);

    $this->artisan('plans:grant-pro', ['email' => $user->email, '--force' => true])
        ->expectsOutputToContain('Provide --expires')
        ->assertFailed();
    $this->artisan('plans:grant-pro', ['email' => 'missing@example.com', '--indefinite' => true, '--force' => true])
        ->assertFailed();

    $this->assertDatabaseCount('user_plan_grants', 0);
});

test('grant and revoke commands create auditable lifecycle records', function () {
    $user = User::factory()->create(['email' => 'pro@example.com']);

    $this->artisan('plans:grant-pro', [
        'email' => $user->email,
        '--expires' => now('UTC')->addMonth()->toIso8601String(),
        '--force' => true,
    ])->assertSuccessful();

    $this->assertDatabaseHas('user_plan_grants', [
        'user_id' => $user->getKey(),
        'plan_code' => PlanCode::Pro->value,
        'source' => 'admin',
        'revoked_at' => null,
    ]);

    $this->artisan('plans:revoke-pro', ['email' => $user->email, '--force' => true])->assertSuccessful();

    expect($user->planGrants()->firstOrFail()->revoked_at)->not->toBeNull();
});

test('public HTTP surface exposes no plan grant mutation route', function () {
    $user = User::factory()->create();

    $this->actingAs($user)->post('/plans/grants', ['plan_code' => 'pro', 'user_id' => $user->getKey()])
        ->assertNotFound();
    $this->delete('/plans/grants/1')->assertNotFound();

    $this->assertDatabaseCount('user_plan_grants', 0);
});
