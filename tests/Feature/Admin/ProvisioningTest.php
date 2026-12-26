<?php

use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Support\Facades\Hash;

uses(LazilyRefreshDatabase::class);

it('creates a verified administrator without public registration', function () {
    $this->artisan('admin:create', [
        'name' => 'New Operator',
        'email' => ' NEW-ADMIN@example.com ',
        '--password' => 'StrongPassword123',
    ])->assertSuccessful();

    $admin = User::where('email', 'new-admin@example.com')->firstOrFail();

    expect($admin->name)->toBe('New Operator')
        ->and($admin->is_admin)->toBeTrue()
        ->and($admin->hasVerifiedEmail())->toBeTrue()
        ->and(Hash::check('StrongPassword123', $admin->password))->toBeTrue();
});

it('rejects administrator creation for duplicate emails', function () {
    User::factory()->create(['email' => 'taken@example.com']);

    $this->artisan('admin:create', [
        'name' => 'Duplicate Operator',
        'email' => 'TAKEN@example.com',
        '--password' => 'StrongPassword123',
    ])->assertFailed();

    expect(User::where('email', 'taken@example.com')->count())->toBe(1);
});

it('rejects administrator creation for weak passwords', function () {
    $this->artisan('admin:create', [
        'name' => 'Weak Operator',
        'email' => 'weak@example.com',
        '--password' => 'weak',
    ])->assertFailed();

    $this->assertDatabaseMissing('users', ['email' => 'weak@example.com']);
});

it('grants administrator access to a confirmed existing user', function () {
    $user = User::factory()->create(['email' => 'operator@example.com']);

    $this->artisan('admin:grant', ['email' => $user->email])
        ->expectsConfirmation('Grant administrator access to this user?', 'yes')
        ->assertSuccessful();

    expect($user->refresh()->is_admin)->toBeTrue();
});

it('fails safely when granting administrator access to an unknown user', function () {
    $this->artisan('admin:grant', ['email' => 'missing@example.com'])
        ->expectsOutput('No user exists with the email address missing@example.com.')
        ->assertFailed();
});

it('handles granting an existing administrator idempotently', function () {
    $admin = User::factory()->admin()->create(['email' => 'admin@example.com']);

    $this->artisan('admin:grant', ['email' => $admin->email])
        ->expectsOutput("{$admin->name} <{$admin->email}> is already an administrator.")
        ->assertSuccessful();

    expect($admin->refresh()->is_admin)->toBeTrue();
});

it('revokes administrator access after confirmation when another administrator remains', function () {
    $admin = User::factory()->admin()->create(['email' => 'revoke@example.com']);
    User::factory()->admin()->create();

    $this->artisan('admin:revoke', ['email' => $admin->email])
        ->expectsConfirmation('Revoke administrator access from this user?', 'yes')
        ->assertSuccessful();

    expect($admin->refresh()->is_admin)->toBeFalse();
});

it('prevents revoking the final administrator', function () {
    $admin = User::factory()->admin()->create(['email' => 'final@example.com']);

    $this->artisan('admin:revoke', ['email' => $admin->email])
        ->expectsOutput('The final administrator cannot be revoked. Grant another administrator first.')
        ->assertFailed();

    expect($admin->refresh()->is_admin)->toBeTrue();
});

it('defaults new users to non-administrator access', function () {
    $user = User::factory()->create();

    expect($user->is_admin)->toBeFalse();
    $this->assertDatabaseHas('users', ['id' => $user->id, 'is_admin' => false]);
});

it('does not allow mass assignment to elevate a user', function () {
    $user = User::factory()->create();

    $user->fill(['is_admin' => true])->save();

    expect($user->refresh()->is_admin)->toBeFalse();
});

it('does not expose a public waitlist endpoint that could create or elevate users', function () {
    $this->post('/waitlist', [
        'email' => 'prospect@example.com',
        'is_admin' => true,
    ])->assertNotFound();

    $this->assertDatabaseMissing('users', ['email' => 'prospect@example.com']);
});

it('does not seed the demo account outside local or testing environments', function () {
    $this->app['env'] = 'production';

    (new DatabaseSeeder)->run();

    expect(User::query()->count())->toBe(0);
});
