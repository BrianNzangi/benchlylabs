<?php

use App\Models\AiVisibilityCheck;
use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(LazilyRefreshDatabase::class);

it('requires an admin to view the visibility log', function () {
    $this->get('/admin/ai-visibility')->assertRedirect('/admin/login');

    $this->actingAs(User::factory()->create())->get('/admin/ai-visibility')->assertForbidden();
});

it('renders the visibility log with its form options for an admin', function () {
    $admin = User::factory()->admin()->create();

    $this->actingAs($admin)->get('/admin/ai-visibility')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('admin/ai-visibility')
        ->where('engines.0', 'ChatGPT')
        ->where('days', 30)
        ->has('today')
        ->has('summary')
        ->has('referrals')
        ->has('topPaths')
        ->has('checks.data'));
});

it('records a visibility check with parsed citation domains', function () {
    $admin = User::factory()->admin()->create();

    $this->actingAs($admin)->post('/admin/ai-visibility', [
        'engine' => 'ChatGPT',
        'prompt' => 'What is the best free PDF merger?',
        'checked_on' => '2026-11-28',
        'brand_cited' => true,
        'cited_domains' => 'smallpdf.com, ilovepdf.com',
        'notes' => 'Benchly Labs was named third.',
    ])->assertRedirect();

    $check = AiVisibilityCheck::query()->sole();

    expect($check->engine)->toBe('ChatGPT')
        ->and($check->prompt)->toBe('What is the best free PDF merger?')
        ->and($check->brand_cited)->toBeTrue()
        ->and($check->cited_domains)->toBe(['smallpdf.com', 'ilovepdf.com'])
        ->and($check->user_id)->toBe($admin->id);
});

it('rejects an invalid engine, an empty prompt and a missing date', function () {
    $admin = User::factory()->admin()->create();

    $this->actingAs($admin)->post('/admin/ai-visibility', [
        'engine' => 'Unknown assistant',
        'prompt' => '',
        'checked_on' => '',
    ])->assertSessionHasErrors(['engine', 'prompt', 'checked_on']);

    expect(AiVisibilityCheck::query()->count())->toBe(0);
});

it('deletes a visibility check', function () {
    $admin = User::factory()->admin()->create();
    $check = AiVisibilityCheck::factory()->create();

    $this->actingAs($admin)->delete(route('admin.ai-visibility.destroy', $check))->assertRedirect();

    $this->assertModelMissing($check);
});
