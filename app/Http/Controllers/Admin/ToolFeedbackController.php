<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ToolFeedback;
use App\Support\Tools\ToolRegistry;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

final class ToolFeedbackController extends Controller
{
    public function index(Request $request): Response
    {
        $tool = $request->string('tool')->toString();
        $rating = $request->integer('rating');
        $search = trim($request->string('q')->toString());

        $feedback = ToolFeedback::query()
            ->when($tool !== '', fn ($query) => $query->where('tool', $tool))
            ->when($rating >= ToolFeedback::RATING_MIN && $rating <= ToolFeedback::RATING_MAX, fn ($query) => $query->where('rating', $rating))
            ->when($search !== '', function ($query) use ($search): void {
                $like = '%'.addcslashes($search, '%_\\').'%';

                $query->where('comment', 'like', $like);
            })
            ->latest('created_at')
            ->latest('id')
            ->paginate(25)
            ->withQueryString()
            ->through(fn (ToolFeedback $item): array => [
                'id' => $item->getKey(),
                'tool' => $item->tool,
                'rating' => $item->rating,
                'comment' => $item->comment,
                'created_at' => $item->created_at?->toIso8601String(),
            ]);

        $tools = app(ToolRegistry::class)->all()
            ->map(fn ($tool): array => ['value' => $tool->id, 'label' => $tool->name])
            ->values()
            ->all();

        return Inertia::render('admin/feedback/index', [
            'admin' => $request->user(),
            'feedback' => $feedback,
            'tools' => $tools,
            'filters' => [
                'tool' => $tool,
                'rating' => $rating >= ToolFeedback::RATING_MIN && $rating <= ToolFeedback::RATING_MAX ? $rating : '',
                'q' => $search,
            ],
            'summary' => [
                'total' => ToolFeedback::query()->count(),
                'average' => round((float) ToolFeedback::query()->avg('rating'), 1),
                'distribution' => collect(range(ToolFeedback::RATING_MAX, ToolFeedback::RATING_MIN))
                    ->mapWithKeys(fn (int $value): array => [$value => ToolFeedback::query()->where('rating', $value)->count()])
                    ->all(),
            ],
        ]);
    }

    public function destroy(ToolFeedback $feedback): RedirectResponse
    {
        $feedback->delete();

        return back()->with('status', 'Feedback removed.');
    }
}
