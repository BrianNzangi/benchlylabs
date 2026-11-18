<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\AnalyticsRequest;
use App\Models\User;
use App\Services\Analytics\AnalyticsReportService;
use Carbon\CarbonImmutable;
use Inertia\Inertia;
use Inertia\Response;

class AnalyticsController extends Controller
{
    /**
     * Handle the incoming request.
     */
    public function __invoke(AnalyticsRequest $request, AnalyticsReportService $reports): Response
    {
        $validated = $request->validated();
        $timezone = (string) config('analytics.reporting_timezone');
        $start = CarbonImmutable::createFromFormat('Y-m-d', $validated['start'], $timezone)->startOfDay()->utc();
        $endExclusive = CarbonImmutable::createFromFormat('Y-m-d', $validated['end'], $timezone)->addDay()->startOfDay()->utc();
        $user = $request->user();
        assert($user instanceof User);

        return Inertia::render('admin/analytics', [
            'admin' => ['id' => $user->getKey(), 'name' => $user->name, 'email' => $user->email, 'is_admin' => true],
            'filters' => ['preset' => $validated['preset'], 'start' => $validated['start'], 'end' => $validated['end']],
            'reportingTimezone' => $timezone,
            'measurementStartedAt' => '2026-10-08',
            'report' => $reports->report($start, $endExclusive),
        ]);
    }
}
