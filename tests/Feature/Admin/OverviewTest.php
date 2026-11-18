<?php

use App\Enums\ContentStatus;
use App\Models\AnalyticsEvent;
use App\Models\Article;
use App\Models\Page;
use App\Models\User;
use App\Models\UserPlanGrant;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(LazilyRefreshDatabase::class);

it('renders a data-backed administrative overview', function () {
    $admin = User::factory()->admin()->create();
    User::factory()->count(3)->create();
    UserPlanGrant::factory()->create();

    Article::factory()->create(['author_id' => $admin->id, 'status' => ContentStatus::Draft]);
    Article::factory()->create(['author_id' => $admin->id, 'status' => ContentStatus::Published, 'published_at' => now()]);
    Page::factory()->create(['status' => ContentStatus::Scheduled, 'scheduled_at' => now()->addDay()]);

    AnalyticsEvent::factory()->count(2)->create();
    AnalyticsEvent::factory()->failed()->create();

    $this->actingAs($admin)->get('/admin')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('admin/overview')
        ->where('overview.kpis.users', 5)
        ->where('overview.kpis.newUsers', 5)
        ->where('overview.kpis.proUsers', 1)
        ->where('overview.kpis.published', 1)
        ->where('overview.kpis.drafts', 1)
        ->where('overview.kpis.scheduled', 1)
        ->where('overview.kpis.operations', 3)
        ->where('overview.kpis.successRate', 66.7)
        ->where('overview.kpis.hasActivity', true)
        ->where('overview.content.articles.total', 2)
        ->where('overview.content.articles.draft', 1)
        ->where('overview.content.articles.published', 1)
        ->where('overview.content.pages.total', 1)
        ->where('overview.content.pages.scheduled', 1)
        ->has('overview.activity.trend', 7)
        ->where('overview.activity.topTools.0.key', 'merge-pdf')
        ->where('overview.activity.topTools.0.starts', 3)
        ->has('overview.recent.content', 3)
        ->has('overview.recent.users', 5));
});

it('shows an honest empty state when nothing has happened yet', function () {
    $admin = User::factory()->admin()->create();

    $this->actingAs($admin)->get('/admin')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->where('overview.kpis.operations', 0)
        ->where('overview.kpis.hasActivity', false)
        ->where('overview.kpis.published', 0)
        ->has('overview.recent.content', 0)
        ->has('overview.recent.users', 1));
});

it('renders when there are pages but no articles', function () {
    $admin = User::factory()->admin()->create();
    Page::factory()->create(['status' => ContentStatus::Published, 'published_at' => now()]);

    $this->actingAs($admin)->get('/admin')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->has('overview.recent.content', 1)
        ->where('overview.recent.content.0.type', 'Page'));
});

it('keeps the overview administrator only', function () {
    $this->get('/admin')->assertRedirect('/admin/login');

    $this->actingAs(User::factory()->create())->get('/admin')->assertForbidden();
});
