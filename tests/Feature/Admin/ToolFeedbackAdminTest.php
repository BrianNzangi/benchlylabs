<?php

use App\Models\ToolFeedback;
use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(LazilyRefreshDatabase::class);

beforeEach(function () {
    $this->admin = User::factory()->admin()->create();
});

it('protects the feedback review routes', function () {
    $feedback = ToolFeedback::factory()->create();

    $this->get('/admin/feedback')->assertRedirect(route('admin.login'));
    $this->delete("/admin/feedback/{$feedback->id}")->assertRedirect(route('admin.login'));

    $this->actingAs(User::factory()->create())->get('/admin/feedback')->assertForbidden();
});

it('lists feedback newest first with filters and a summary', function () {
    ToolFeedback::factory()->create(['tool' => 'compress-pdf', 'rating' => 5, 'comment' => 'Great', 'created_at' => now()->subDay()]);
    ToolFeedback::factory()->create(['tool' => 'merge-pdf', 'rating' => 2, 'comment' => 'Slow', 'created_at' => now()]);

    $this->actingAs($this->admin)->get('/admin/feedback')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('admin/feedback/index')
        ->has('feedback.data', 2)
        ->where('feedback.data.0.tool', 'merge-pdf')
        ->where('summary.total', 2)
        ->where('summary.average', 3.5)
        ->has('tools', 16));

    $this->actingAs($this->admin)->get('/admin/feedback?rating=5')->assertInertia(fn (Assert $page) => $page
        ->has('feedback.data', 1)
        ->where('feedback.data.0.tool', 'compress-pdf'));

    $this->actingAs($this->admin)->get('/admin/feedback?tool=merge-pdf&q=slow')->assertInertia(fn (Assert $page) => $page
        ->has('feedback.data', 1)
        ->where('feedback.data.0.rating', 2));
});

it('removes a feedback entry', function () {
    $feedback = ToolFeedback::factory()->create();

    $this->actingAs($this->admin)->delete("/admin/feedback/{$feedback->id}")->assertRedirect();

    expect(ToolFeedback::count())->toBe(0);
});

it('exposes feedback in the admin navigation', function () {
    expect(file_get_contents(resource_path('js/components/admin/admin-navigation.tsx')))
        ->toContain("label: 'Feedback'", "href: '/admin/feedback'");
});
