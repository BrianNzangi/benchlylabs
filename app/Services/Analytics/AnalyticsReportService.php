<?php

namespace App\Services\Analytics;

use App\Models\AnalyticsEvent;
use App\Support\Tools\ToolCategory;
use App\Support\Tools\ToolRegistry;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Builder;

final readonly class AnalyticsReportService
{
    public function __construct(private ToolRegistry $tools) {}

    /** @return array<string, mixed> */
    public function report(CarbonImmutable $start, CarbonImmutable $endExclusive): array
    {
        $base = fn (): Builder => AnalyticsEvent::query()->where('event_type', 'server_operation')->where('started_at', '>=', $start)->where('started_at', '<', $endExclusive);
        $outcomes = $base()->selectRaw('outcome, count(*) as aggregate')->groupBy('outcome')->pluck('aggregate', 'outcome');
        $succeeded = (int) ($outcomes['succeeded'] ?? 0);
        $failed = (int) ($outcomes['failed'] ?? 0);
        $processing = (int) ($outcomes['processing'] ?? 0);
        $decided = $succeeded + $failed;
        $daily = $base()->selectRaw('DATE(started_at) as day, outcome, count(*) as aggregate')->groupBy('day', 'outcome')->orderBy('day')->get()->groupBy('day');
        $trend = [];
        for ($day = $start->startOfDay(); $day->lessThan($endExclusive); $day = $day->addDay()) {
            $rows = $daily->get($day->toDateString(), collect());
            $trend[] = ['date' => $day->toDateString(), 'succeeded' => (int) ($rows->firstWhere('outcome', 'succeeded')?->aggregate ?? 0), 'failed' => (int) ($rows->firstWhere('outcome', 'failed')?->aggregate ?? 0)];
        }
        $toolRows = $base()->selectRaw('tool_key, category_key, count(*) as starts')->selectRaw("count(*) filter (where outcome = 'succeeded') as successes")->selectRaw("count(*) filter (where outcome = 'failed') as failures")->selectRaw('count(*) filter (where downloaded_at is not null) as downloads')->groupBy('tool_key', 'category_key')->get();
        $toolReport = $toolRows->map(function (AnalyticsEvent $row): array {
            $tool = $this->tools->find($row->tool_key);
            $decided = (int) $row->successes + (int) $row->failures;

            return ['key' => $row->tool_key, 'name' => $tool?->name ?? $row->tool_key, 'category' => $tool?->category->label() ?? $row->category_key, 'starts' => (int) $row->starts, 'successes' => (int) $row->successes, 'failures' => (int) $row->failures, 'success_rate' => $decided > 0 ? round(((int) $row->successes / $decided) * 100, 1) : null, 'downloads' => (int) $row->downloads];
        })->sortBy([['starts', 'desc'], ['name', 'asc']])->values()->all();
        $categoryReport = collect(ToolCategory::cases())->map(fn (ToolCategory $category): array => ['key' => $category->value, 'name' => $category->label(), 'operations' => (int) $toolRows->where('category_key', $category->value)->sum('starts')])->filter(fn (array $category): bool => $category['operations'] > 0)->values()->all();
        $averageDuration = $base()->whereIn('outcome', ['succeeded', 'failed'])->whereNotNull('duration_ms')->avg('duration_ms');

        return [
            'kpis' => ['successful_operations' => $succeeded, 'failed_operations' => $failed, 'downloads' => $base()->whereNotNull('downloaded_at')->count(), 'success_rate' => $decided > 0 ? round(($succeeded / $decided) * 100, 1) : null],
            'trend' => $trend, 'categories' => $categoryReport, 'tools' => $toolReport,
            'outcomes' => ['succeeded' => $succeeded, 'failed' => $failed, 'processing' => $processing],
            'operational_health' => ['average_duration_ms' => $averageDuration !== null ? (int) round((float) $averageDuration) : null, 'stale_processing' => $base()->where('outcome', 'processing')->where('started_at', '<', now('UTC')->subMinutes(15))->count(), 'cleanup_status' => null],
            'availability' => ['page_views' => 'Measurement not configured', 'unique_visitors' => 'Visitor measurement not configured', 'tool_views' => 'Measurement not configured', 'client_reported_executions' => 'Measurement not configured', 'cleanup_status' => 'Cleanup execution status unavailable'],
        ];
    }
}
