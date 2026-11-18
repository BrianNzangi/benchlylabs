<?php

namespace App\Http\Controllers\Admin;

use App\Enums\ContentStatus;
use App\Http\Controllers\Controller;
use App\Models\Article;
use App\Models\Page;
use App\Models\User;
use App\Models\UserPlanGrant;
use App\Services\Analytics\AnalyticsReportService;
use Carbon\CarbonImmutable;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class OverviewController extends Controller
{
    /**
     * Handle the incoming request.
     */
    public function __invoke(Request $request, AnalyticsReportService $analytics): Response
    {
        $user = $request->user();
        assert($user instanceof User);

        $now = CarbonImmutable::now('UTC');
        $timezone = (string) config('analytics.reporting_timezone');
        $start = CarbonImmutable::now($timezone)->subDays(6)->startOfDay()->utc();
        $endExclusive = CarbonImmutable::now($timezone)->addDay()->startOfDay()->utc();
        $report = $analytics->report($start, $endExclusive);

        $articleStatuses = $this->statusCounts(Article::class);
        $pageStatuses = $this->statusCounts(Page::class);
        $operations = $report['kpis']['successful_operations'] + $report['kpis']['failed_operations'];

        return Inertia::render('admin/overview', [
            'admin' => [
                'id' => $user->getKey(),
                'name' => $user->name,
                'email' => $user->email,
                'is_admin' => true,
            ],
            'overview' => [
                'kpis' => [
                    'users' => User::query()->count(),
                    'newUsers' => User::query()->where('created_at', '>=', $now->subDays(7))->count(),
                    'proUsers' => UserPlanGrant::query()->activeProAt($now)->distinct()->count('user_id'),
                    'published' => Article::query()->public()->count() + Page::query()->public()->count(),
                    'drafts' => ($articleStatuses['draft'] ?? 0) + ($pageStatuses['draft'] ?? 0),
                    'scheduled' => ($articleStatuses['scheduled'] ?? 0) + ($pageStatuses['scheduled'] ?? 0),
                    'operations' => $operations,
                    'successRate' => $report['kpis']['success_rate'],
                    'downloads' => $report['kpis']['downloads'],
                    'hasActivity' => $operations + $report['outcomes']['processing'] > 0,
                ],
                'content' => [
                    'articles' => $this->contentSummary($articleStatuses),
                    'pages' => $this->contentSummary($pageStatuses),
                ],
                'activity' => [
                    'trend' => $report['trend'],
                    'topTools' => array_slice($report['tools'], 0, 5),
                ],
                'recent' => [
                    'content' => Article::query()->latest('updated_at')->take(5)->get()->toBase()
                        ->map(fn (Article $article): array => [
                            'id' => $article->getKey(),
                            'type' => 'Article',
                            'title' => $article->title,
                            'status' => $article->status->value,
                            'updatedAt' => $article->updated_at?->toIso8601String(),
                            'editUrl' => route('admin.content.articles.edit', $article),
                        ])
                        ->merge(Page::query()->latest('updated_at')->take(5)->get()->toBase()
                            ->map(fn (Page $page): array => [
                                'id' => $page->getKey(),
                                'type' => 'Page',
                                'title' => $page->title,
                                'status' => $page->status->value,
                                'updatedAt' => $page->updated_at?->toIso8601String(),
                                'editUrl' => route('admin.content.pages.edit', $page),
                            ]))
                        ->sortByDesc('updatedAt')
                        ->take(5)
                        ->values()
                        ->all(),
                    'users' => User::query()->latest('created_at')->take(5)->get()
                        ->map(fn (User $member): array => [
                            'id' => $member->getKey(),
                            'name' => $member->name,
                            'email' => $member->email,
                            'verified' => $member->email_verified_at !== null,
                            'isAdmin' => (bool) $member->is_admin,
                            'joinedAt' => $member->created_at?->toIso8601String(),
                        ])
                        ->all(),
                ],
            ],
        ]);
    }

    /**
     * @param  class-string<Article|Page>  $model
     * @return array<string, int>
     */
    private function statusCounts(string $model): array
    {
        return $model::query()
            ->selectRaw('status, count(*) as aggregate')
            ->groupBy('status')
            ->pluck('aggregate', 'status')
            ->map(fn (mixed $value): int => (int) $value)
            ->all();
    }

    /**
     * @param  array<string, int>  $counts
     * @return array{total: int, draft: int, published: int, scheduled: int, archived: int}
     */
    private function contentSummary(array $counts): array
    {
        return [
            'total' => array_sum($counts),
            'draft' => $counts[ContentStatus::Draft->value] ?? 0,
            'published' => $counts[ContentStatus::Published->value] ?? 0,
            'scheduled' => $counts[ContentStatus::Scheduled->value] ?? 0,
            'archived' => $counts[ContentStatus::Archived->value] ?? 0,
        ];
    }
}
