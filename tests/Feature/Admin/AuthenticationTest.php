<?php

use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Support\Facades\Hash;

uses(LazilyRefreshDatabase::class);

it('renders the administrator login page without public caching', function () {
    $response = $this->get('/admin/login');

    $response->assertOk()
        ->assertHeader('Cache-Control', 'max-age=0, no-store, private')
        ->assertHeader('X-Robots-Tag', 'noindex, nofollow, noarchive')
        ->assertInertia(fn ($page) => $page->component('admin/login'));
});

it('authenticates an administrator and regenerates the session', function () {
    $admin = User::factory()->admin()->create(['password' => 'correct-password']);
    $this->get('/admin/login');
    $previousSessionId = session()->getId();

    $response = $this->post('/admin/login', [
        'email' => $admin->email,
        'password' => 'correct-password',
    ]);

    $response->assertRedirect(route('admin.overview'));
    $this->assertAuthenticatedAs($admin);
    expect(session()->getId())->not->toBe($previousSessionId);
});

it('ignores a stale public intended url after administrator login', function () {
    $admin = User::factory()->admin()->create(['password' => 'correct-password']);

    $response = $this->withSession(['url.intended' => '/dashboard'])
        ->post('/admin/login', [
            'email' => $admin->email,
            'password' => 'correct-password',
        ]);

    $response->assertRedirect(route('admin.overview'));
    $this->assertAuthenticatedAs($admin);
});

it('stores administrator passwords as secure hashes', function () {
    $admin = User::factory()->admin()->create(['password' => 'correct-password']);

    expect($admin->password)->not->toBe('correct-password')
        ->and(Hash::check('correct-password', $admin->password))->toBeTrue();
});

it('returns the same error for invalid non-admin and nonexistent credentials', function (string $email, bool $createUser) {
    if ($createUser) {
        User::factory()->create(['email' => $email, 'password' => 'correct-password']);
    }

    $response = $this->from('/admin/login')->post('/admin/login', [
        'email' => $email,
        'password' => 'correct-password',
    ]);

    $response->assertRedirect('/admin/login')->assertSessionHasErrors([
        'email' => 'The provided credentials are invalid.',
    ]);
    $this->assertGuest();
})->with([
    'non-administrator' => ['member@example.com', true],
    'nonexistent account' => ['missing@example.com', false],
]);

it('requires both administrator credentials', function () {
    $this->from('/admin/login')->post('/admin/login')
        ->assertRedirect('/admin/login')
        ->assertSessionHasErrors([
            'email' => 'Enter your email address.',
            'password' => 'Enter your password.',
        ]);
});

it('throttles repeated administrator login attempts', function () {
    User::factory()->admin()->create([
        'email' => 'rate-limit@example.com',
        'password' => 'correct-password',
    ]);

    foreach (range(1, 5) as $attempt) {
        $this->post('/admin/login', [
            'email' => 'rate-limit@example.com',
            'password' => 'wrong-password',
        ])->assertRedirect();
    }

    $this->post('/admin/login', [
        'email' => 'rate-limit@example.com',
        'password' => 'wrong-password',
    ])->assertTooManyRequests();
});

it('throttles login attempts across different email addresses from one ip', function () {
    foreach (range(1, 20) as $attempt) {
        $this->post('/admin/login', [
            'email' => "unknown{$attempt}@example.com",
            'password' => 'wrong-password',
        ])->assertRedirect();
    }

    $this->post('/admin/login', [
        'email' => 'another-unknown@example.com',
        'password' => 'wrong-password',
    ])->assertTooManyRequests();
});

it('logs an administrator out and invalidates the authenticated session', function () {
    $admin = User::factory()->admin()->create();
    $this->actingAs($admin)->withSession(['_token' => 'previous-token', 'admin-session-marker' => 'present']);

    $response = $this->post('/admin/logout');

    $response->assertRedirect(route('admin.login'))->assertSessionMissing('admin-session-marker');
    $this->assertGuest();
    expect(session()->token())->not->toBe('previous-token');
    $this->get('/admin')->assertRedirect(route('admin.login'));
});

it('rejects administrator login posts without a csrf token outside the test environment', function () {
    $this->app->detectEnvironment(fn (): string => 'production');

    $this->post('/admin/login', [
        'email' => 'admin@example.com',
        'password' => 'password',
    ])->assertStatus(419);
});
