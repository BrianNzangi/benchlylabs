<?php

use App\Models\AnalyticsEvent;
use App\Models\User;
use App\Services\Tools\ToolOperationManager;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

uses(LazilyRefreshDatabase::class);

it('protects analytics with the administrator boundary', function () {
    $this->get('/admin/analytics')->assertRedirect(route('admin.login'));
    $this->actingAs(User::factory()->create())->get('/admin/analytics')->assertForbidden();
});

it('reports bounded server verified metrics with canonical tool names', function () {
    $admin = User::factory()->admin()->create();
    AnalyticsEvent::factory()->create(['tool_key' => 'merge-pdf', 'started_at' => '2026-10-08 10:00:00', 'completed_at' => '2026-10-08 10:00:01', 'duration_ms' => 1000, 'downloaded_at' => '2026-10-08 10:05:00']);
    AnalyticsEvent::factory()->failed()->create(['tool_key' => 'merge-pdf', 'started_at' => '2026-10-08 11:00:00', 'completed_at' => '2026-10-08 11:00:02', 'duration_ms' => 2000]);
    AnalyticsEvent::factory()->processing()->create(['tool_key' => 'image-resize', 'category_key' => 'image', 'started_at' => '2026-10-08 12:00:00']);
    AnalyticsEvent::factory()->create(['started_at' => '2026-10-07 23:59:59']);

    $this->actingAs($admin)->get('/admin/analytics?preset=custom&start=2026-10-08&end=2026-10-08')
        ->assertOk()
        ->assertHeader('Cache-Control', 'max-age=0, no-store, private')
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/analytics')
            ->where('report.kpis.successful_operations', 1)
            ->where('report.kpis.failed_operations', 1)
            ->where('report.kpis.downloads', 1)
            ->where('report.kpis.success_rate', 50)
            ->where('report.outcomes.processing', 1)
            ->where('report.tools.0.name', 'Merge PDF')
            ->where('report.availability.unique_visitors', 'Visitor measurement not configured')
            ->missing('events'));
});

it('uses a thirty day default and validates custom ranges', function () {
    $admin = User::factory()->admin()->create();
    $this->travelTo('2026-10-08 12:00:00 UTC');

    $this->actingAs($admin)->get('/admin/analytics')
        ->assertInertia(fn (Assert $page) => $page
            ->where('filters.preset', '30d')
            ->where('filters.start', '2026-09-09')
            ->where('filters.end', '2026-10-08'));

    $this->actingAs($admin)->get('/admin/analytics?preset=custom&start=2026-10-09&end=2026-10-08')
        ->assertSessionHasErrors('end');
    $this->actingAs($admin)->get('/admin/analytics?preset=custom&start=2024-01-01&end=2026-10-08')
        ->assertSessionHasErrors('end');
    $this->actingAs($admin)->get('/admin/analytics?preset=custom&start=not-a-date&end=2026-10-08')
        ->assertSessionHasErrors('start');
});

it('records only allowlisted operation facts and updates lifecycle once', function () {
    Storage::fake('tools');
    $manager = app(ToolOperationManager::class);
    $operation = $manager->create('merge-pdf', processingStarted: true);
    $manager->complete($operation);

    $event = AnalyticsEvent::query()->sole();
    expect($event->tool_key)->toBe('merge-pdf')
        ->and($event->category_key)->toBe('pdf')
        ->and($event->outcome)->toBe('succeeded')
        ->and($event->duration_ms)->toBeGreaterThanOrEqual(0)
        ->and(Schema::getColumnListing('analytics_events'))->not->toContain('filename', 'payload', 'ip_address', 'operation_uuid', 'error_message', 'capability');
});

it('records operation facts and completes analytics for multi-output operations', function () {
    Storage::fake('tools');
    $manager = app(ToolOperationManager::class);
    $operation = $manager->create('compress-pdf', processingStarted: true);
    $manager->completeOutputs($operation, [
        'result-1' => ['path' => 'compressed.pdf', 'name' => 'compressed.pdf', 'type' => 'application/pdf', 'size' => 100, 'pageCount' => 1],
    ]);

    $event = AnalyticsEvent::query()->sole();
    expect($event->tool_key)->toBe('compress-pdf')
        ->and($event->outcome)->toBe('succeeded')
        ->and($event->completed_at)->not->toBeNull()
        ->and($event->duration_ms)->toBeGreaterThanOrEqual(0);
});

it('cleans events strictly older than retention', function () {
    $this->travelTo('2026-10-08 12:00:00 UTC');
    AnalyticsEvent::factory()->create(['started_at' => now()->subDays(401)]);
    AnalyticsEvent::factory()->create(['started_at' => now()->subDays(400)]);

    $this->artisan('analytics:cleanup')->assertSuccessful();

    expect(AnalyticsEvent::query()->count())->toBe(1);
});
