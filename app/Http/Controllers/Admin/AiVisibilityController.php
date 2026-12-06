<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreAiVisibilityCheckRequest;
use App\Models\AiReferral;
use App\Models\AiVisibilityCheck;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

final class AiVisibilityController extends Controller
{
    public function index(Request $request): Response
    {
        $days = max(7, min(90, $request->integer('days', 30)));
        $since = now('UTC')->subDays($days)->toDateString();

        $checks = AiVisibilityCheck::query()->where('checked_on', '>=', $since);
        $totalChecks = (clone $checks)->count();
        $brandCited = (clone $checks)->where('brand_cited', true)->count();

        return Inertia::render('admin/ai-visibility', [
            'admin' => $request->user(),
            'days' => $days,
            'summary' => [
                'referrals' => (int) AiReferral::query()->where('visited_on', '>=', $since)->sum('hits'),
                'checks' => $totalChecks,
                'brand_cited_rate' => $totalChecks > 0 ? (int) round($brandCited / $totalChecks * 100) : null,
            ],
            'referrals' => AiReferral::query()
                ->where('visited_on', '>=', $since)
                ->selectRaw('source, SUM(hits) as hits')
                ->groupBy('source')
                ->orderByDesc('hits')
                ->get()
                ->map(fn (AiReferral $row): array => ['source' => (string) $row->source, 'hits' => (int) $row->hits])
                ->values(),
            'topPaths' => AiReferral::query()
                ->where('visited_on', '>=', $since)
                ->selectRaw('path, SUM(hits) as hits')
                ->groupBy('path')
                ->orderByDesc('hits')
                ->limit(10)
                ->get()
                ->map(fn (AiReferral $row): array => ['path' => (string) $row->path, 'hits' => (int) $row->hits])
                ->values(),
            'checks' => AiVisibilityCheck::with('user')
                ->where('checked_on', '>=', $since)
                ->orderByDesc('checked_on')
                ->orderByDesc('id')
                ->paginate(15)
                ->withQueryString(),
            'engines' => array_values((array) config('analytics.ai_visibility_engines')),
            'today' => now('UTC')->toDateString(),
        ]);
    }

    public function store(StoreAiVisibilityCheckRequest $request): RedirectResponse
    {
        $data = $request->validated();

        AiVisibilityCheck::create([
            'user_id' => $request->user()->id,
            'engine' => $data['engine'],
            'prompt' => $data['prompt'],
            'checked_on' => $data['checked_on'],
            'brand_cited' => (bool) ($data['brand_cited'] ?? false),
            'cited_domains' => $this->domains($data['cited_domains'] ?? null),
            'notes' => $data['notes'] ?? null,
        ]);

        return back()->with('status', 'Visibility check recorded.');
    }

    public function destroy(AiVisibilityCheck $check): RedirectResponse
    {
        $check->delete();

        return back()->with('status', 'Visibility check removed.');
    }

    /**
     * @return list<string>|null
     */
    private function domains(?string $value): ?array
    {
        if (! $value) {
            return null;
        }

        $domains = collect(preg_split('/[\s,]+/', Str::lower($value)) ?: [])
            ->map(fn (string $domain): string => trim($domain))
            ->filter()
            ->unique()
            ->take(20)
            ->values()
            ->all();

        return $domains === [] ? null : $domains;
    }
}
