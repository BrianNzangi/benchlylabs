<?php

use App\Enums\PlanCode;
use App\Models\PlanGrantAudit;
use App\Models\User;
use App\Models\UserPlanGrant;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(LazilyRefreshDatabase::class);

it('allows administrators to list users with private safe paginated props', function () {
    $admin = User::factory()->admin()->create();
    $user = User::factory()->create(['name' => 'Amina Example', 'email' => 'amina@example.com']);

    $this->actingAs($admin)->get('/admin/users')
        ->assertOk()
        ->assertHeader('Cache-Control', 'max-age=0, no-store, private')
        ->assertHeader('X-Robots-Tag', 'noindex, nofollow, noarchive')
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/users/index')
            ->has('users.data', 2)
            ->where('summary.total', 2)
            ->where('summary.verified', 2)
            ->where('summary.pro', 0)
            ->where('summary.admins', 1)
            ->where('users.per_page', 20)
            ->where('users.data.0.id', $user->id)
            ->where('users.data.0.name', 'Amina Example')
            ->where('users.data.0.email', 'amina@example.com')
            ->where('users.data.0.emailVerified', true)
            ->where('users.data.0.effectivePlan', 'free')
            ->missing('users.data.0.password')
            ->missing('users.data.0.remember_token')
            ->missing('users.data.0.email_verified_at'));
});

it('searches names and emails case insensitively and trims bounded input', function () {
    $admin = User::factory()->admin()->create();
    User::factory()->create(['name' => 'Zoe Njoroge', 'email' => 'unique@example.com']);
    User::factory()->create(['name' => 'Different User', 'email' => 'other@example.com']);

    $this->actingAs($admin)->get('/admin/users?search='.urlencode('  ZOE  '))
        ->assertInertia(fn (Assert $page) => $page
            ->where('filters.search', 'ZOE')
            ->has('users.data', 1)
            ->where('users.data.0.email', 'unique@example.com'));

    $this->actingAs($admin)->get('/admin/users?search=UNIQUE%40EXAMPLE.COM')
        ->assertInertia(fn (Assert $page) => $page
            ->has('users.data', 1)
            ->where('users.data.0.name', 'Zoe Njoroge'));

    $this->actingAs($admin)->get('/admin/users?search='.str_repeat('a', 101))
        ->assertSessionHasErrors('search');
});

it('filters verification status from the authoritative timestamp', function () {
    $admin = User::factory()->admin()->create();
    $verified = User::factory()->create();
    $unverified = User::factory()->unverified()->create();

    $this->actingAs($admin)->get('/admin/users?verification=verified')
        ->assertInertia(fn (Assert $page) => $page
            ->where('users.data', fn ($users) => collect($users)->pluck('id')->contains($verified->id)
                && ! collect($users)->pluck('id')->contains($unverified->id)));

    $this->actingAs($admin)->get('/admin/users?verification=unverified')
        ->assertInertia(fn (Assert $page) => $page
            ->has('users.data', 1)
            ->where('users.data.0.id', $unverified->id));
});

it('filters by effective plan using active grant semantics', function () {
    $admin = User::factory()->admin()->create();
    $free = User::factory()->create();
    $pro = User::factory()->create();
    $expired = User::factory()->create();
    $revoked = User::factory()->create();
    $future = User::factory()->create();
    UserPlanGrant::factory()->for($pro)->create();
    UserPlanGrant::factory()->for($expired)->expired()->create();
    UserPlanGrant::factory()->for($revoked)->revoked()->create();
    UserPlanGrant::factory()->for($future)->future()->create();

    $this->actingAs($admin)->get('/admin/users?plan=pro')
        ->assertInertia(fn (Assert $page) => $page
            ->has('users.data', 1)
            ->where('users.data.0.id', $pro->id)
            ->where('users.data.0.effectivePlan', 'pro'));

    $this->actingAs($admin)->get('/admin/users?plan=free')
        ->assertInertia(fn (Assert $page) => $page->where('users.data', function ($users) use ($free, $expired, $revoked, $future): bool {
            $ids = collect($users)->pluck('id');

            return $ids->contains($free->id)
                && $ids->contains($expired->id)
                && $ids->contains($revoked->id)
                && $ids->contains($future->id);
        }));
});

it('paginates twenty users and sorts deterministically', function () {
    $admin = User::factory()->admin()->create(['created_at' => now()->subYear()]);
    User::factory()->count(21)->create();

    $this->actingAs($admin)->get('/admin/users')
        ->assertInertia(fn (Assert $page) => $page
            ->has('users.data', 20)
            ->where('users.total', 22)
            ->where('users.last_page', 2));

    $this->actingAs($admin)->get('/admin/users?sort=oldest')
        ->assertInertia(fn (Assert $page) => $page->where('users.data.0.id', $admin->id));
});

it('renders accurate user details grant history and audit history without sensitive data', function () {
    $admin = User::factory()->admin()->create();
    $user = User::factory()->unverified()->create(['name' => '<script>alert(1)</script>']);
    $grant = UserPlanGrant::factory()->for($user)->create([
        'created_by_user_id' => $admin->id,
        'reason' => 'Customer support',
    ]);
    PlanGrantAudit::query()->forceCreate([
        'user_plan_grant_id' => $grant->id,
        'target_user_id' => $user->id,
        'actor_user_id' => $admin->id,
        'action' => 'plan_grant.created',
        'new_state' => ['plan_code' => 'pro'],
        'reason' => 'Customer support',
        'occurred_at' => now(),
    ]);

    $this->actingAs($admin)->get("/admin/users/{$user->id}")
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/users/show')
            ->where('managedUser.id', $user->id)
            ->where('managedUser.name', '<script>alert(1)</script>')
            ->where('managedUser.emailVerified', false)
            ->where('currentPlan.code', 'pro')
            ->where('currentPlan.source', 'admin')
            ->has('grants', 1)
            ->where('grants.0.reason', 'Customer support')
            ->where('grants.0.createdBy.id', $admin->id)
            ->has('auditHistory', 1)
            ->where('auditHistory.0.actor.id', $admin->id)
            ->missing('managedUser.password')
            ->missing('managedUser.remember_token')
            ->missing('grants.0.previous_state')
            ->missing('grants.0.new_state'));
});

it('returns not found for a missing user', function () {
    $admin = User::factory()->admin()->create();

    $this->actingAs($admin)->get('/admin/users/999999')->assertNotFound();
});

it('redirects guests and forbids regular users across user management', function (string $method, string $path) {
    $user = User::factory()->create();

    $this->{$method}($path)->assertRedirect(route('admin.login'));
    $this->actingAs($user)->{$method}($path)->assertForbidden();
})->with([
    'listing' => ['get', '/admin/users'],
    'detail' => ['get', '/admin/users/1'],
    'grant' => ['post', '/admin/users/1/plan-grants'],
]);

it('forbids regular users from revoking an existing scoped grant', function () {
    $regularUser = User::factory()->create();
    $targetUser = User::factory()->create();
    $grant = UserPlanGrant::factory()->for($targetUser)->create();

    $this->actingAs($regularUser)
        ->post("/admin/users/{$targetUser->id}/plan-grants/{$grant->id}/revoke")
        ->assertForbidden();
});

it('creates a server-timed pro grant with actor reason and audit atomically', function () {
    $this->freezeTime();
    $admin = User::factory()->admin()->create();
    $user = User::factory()->create();

    $this->actingAs($admin)->post("/admin/users/{$user->id}/plan-grants", [
        'duration' => '30_days',
        'reason' => '  Customer support  ',
    ])->assertRedirect(route('admin.users.show', $user));

    $grant = $user->planGrants()->sole();
    expect($grant->plan_code)->toBe(PlanCode::Pro->value)
        ->and($grant->source)->toBe('admin')
        ->and($grant->starts_at->equalTo(now('UTC')->floorSecond()))->toBeTrue()
        ->and($grant->expires_at->equalTo(now('UTC')->addDays(30)->floorSecond()))->toBeTrue()
        ->and($grant->created_by_user_id)->toBe($admin->id)
        ->and($grant->reason)->toBe('Customer support');

    $this->assertDatabaseHas('plan_grant_audits', [
        'user_plan_grant_id' => $grant->id,
        'target_user_id' => $user->id,
        'actor_user_id' => $admin->id,
        'action' => 'plan_grant.created',
        'reason' => 'Customer support',
    ]);
});

it('requires an explicit valid duration and generates indefinite grants deliberately', function () {
    $admin = User::factory()->admin()->create();
    $firstUser = User::factory()->create();
    $secondUser = User::factory()->create();

    $this->actingAs($admin)->post("/admin/users/{$firstUser->id}/plan-grants", [])
        ->assertSessionHasErrors('duration');
    $this->actingAs($admin)->post("/admin/users/{$firstUser->id}/plan-grants", ['duration' => 'forever'])
        ->assertSessionHasErrors('duration');
    $this->actingAs($admin)->post("/admin/users/{$secondUser->id}/plan-grants", ['duration' => 'indefinite'])
        ->assertRedirect();

    expect($secondUser->planGrants()->sole()->expires_at)->toBeNull();
});

it('rejects browser-controlled grant fields and duplicate active grants', function () {
    $admin = User::factory()->admin()->create();
    $user = User::factory()->create();
    UserPlanGrant::factory()->for($user)->create();

    $this->actingAs($admin)->post("/admin/users/{$user->id}/plan-grants", [
        'duration' => '7_days',
        'plan_code' => 'free',
        'source' => 'admin',
        'expires_at' => now()->addYears(10),
        'created_by_user_id' => $user->id,
    ])->assertSessionHasErrors(['plan_code', 'source', 'expires_at', 'created_by_user_id']);

    $this->actingAs($admin)->post("/admin/users/{$user->id}/plan-grants", ['duration' => '7_days'])
        ->assertSessionHasErrors('duration');

    $this->assertDatabaseCount('user_plan_grants', 1);
});

it('rolls back grant creation when audit persistence fails', function () {
    $admin = User::factory()->admin()->create();
    $user = User::factory()->create();
    PlanGrantAudit::creating(fn () => throw new RuntimeException('Audit unavailable'));

    $this->actingAs($admin)->post("/admin/users/{$user->id}/plan-grants", ['duration' => '7_days'])
        ->assertServerError();

    $this->assertDatabaseCount('user_plan_grants', 0);
    $this->assertDatabaseCount('plan_grant_audits', 0);
});

it('revokes only the scoped grant and records the actor reason and audit', function () {
    $this->freezeTime();
    $admin = User::factory()->admin()->create();
    $user = User::factory()->create();
    $otherUser = User::factory()->create();
    $grant = UserPlanGrant::factory()->for($user)->create();
    $otherGrant = UserPlanGrant::factory()->for($otherUser)->create();

    $this->actingAs($admin)->post("/admin/users/{$user->id}/plan-grants/{$grant->id}/revoke", [
        'reason' => 'Manual entitlement correction',
    ])->assertRedirect(route('admin.users.show', $user));

    $grant->refresh();
    expect($grant->revoked_at->equalTo(now('UTC')->floorSecond()))->toBeTrue()
        ->and($grant->revoked_by_user_id)->toBe($admin->id)
        ->and($grant->revocation_reason)->toBe('Manual entitlement correction')
        ->and($otherGrant->fresh()->revoked_at)->toBeNull();
    $this->assertDatabaseHas('plan_grant_audits', [
        'user_plan_grant_id' => $grant->id,
        'action' => 'plan_grant.revoked',
        'actor_user_id' => $admin->id,
    ]);
});

it('rejects cross-user revocation through scoped bindings', function () {
    $admin = User::factory()->admin()->create();
    $user = User::factory()->create();
    $otherUser = User::factory()->create();
    $grant = UserPlanGrant::factory()->for($otherUser)->create();

    $this->actingAs($admin)
        ->post("/admin/users/{$user->id}/plan-grants/{$grant->id}/revoke")
        ->assertNotFound();

    expect($grant->fresh()->revoked_at)->toBeNull();
});

it('keeps repeated revocation idempotent without changing original attribution', function () {
    $this->freezeTime();
    $admin = User::factory()->admin()->create();
    $secondAdmin = User::factory()->admin()->create();
    $user = User::factory()->create();
    $grant = UserPlanGrant::factory()->for($user)->create();

    $this->actingAs($admin)->post("/admin/users/{$user->id}/plan-grants/{$grant->id}/revoke", ['reason' => 'Original']);
    $originalRevokedAt = $grant->fresh()->revoked_at;
    $this->travel(5)->minutes();
    $this->actingAs($secondAdmin)->post("/admin/users/{$user->id}/plan-grants/{$grant->id}/revoke", ['reason' => 'Replacement']);

    $grant->refresh();
    expect($grant->revoked_at->equalTo($originalRevokedAt))->toBeTrue()
        ->and($grant->revoked_by_user_id)->toBe($admin->id)
        ->and($grant->revocation_reason)->toBe('Original');
    $this->assertDatabaseCount('plan_grant_audits', 1);
});

it('recalculates the effective plan after revoking one of multiple grants', function () {
    $admin = User::factory()->admin()->create();
    $user = User::factory()->create();
    $firstGrant = UserPlanGrant::factory()->for($user)->create(['expires_at' => now()->addWeek()]);
    UserPlanGrant::factory()->for($user)->indefinite()->create();

    $this->actingAs($admin)->post("/admin/users/{$user->id}/plan-grants/{$firstGrant->id}/revoke")
        ->assertRedirect();

    $this->actingAs($admin)->get("/admin/users/{$user->id}")
        ->assertInertia(fn (Assert $page) => $page
            ->where('currentPlan.code', 'pro')
            ->where('currentPlan.expiresAt', null));
});

it('registers protected post-only mutation routes with rate limiting', function () {
    $store = app('router')->getRoutes()->getByName('admin.users.plan-grants.store');
    $revoke = app('router')->getRoutes()->getByName('admin.users.plan-grants.revoke');

    expect($store)->not->toBeNull()
        ->and($store->methods())->toContain('POST')
        ->and($store->gatherMiddleware())->toContain('auth', 'admin', 'admin.cache', 'throttle:admin-plan-mutations')
        ->and($revoke)->not->toBeNull()
        ->and($revoke->methods())->toContain('POST')
        ->and($revoke->gatherMiddleware())->toContain('auth', 'admin', 'admin.cache', 'throttle:admin-plan-mutations');
});
