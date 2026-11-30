<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreToolFeedbackRequest;
use App\Models\ToolFeedback;
use Illuminate\Http\RedirectResponse;

final class ToolFeedbackController extends Controller
{
    public function store(StoreToolFeedbackRequest $request): RedirectResponse
    {
        $data = $request->validated();

        if (trim((string) ($data['website'] ?? '')) !== '') {
            return back();
        }

        $comment = trim((string) ($data['comment'] ?? ''));

        ToolFeedback::create([
            'tool' => $data['tool'],
            'rating' => $data['rating'],
            'comment' => $comment === '' ? null : $comment,
        ]);

        return back()->with('feedbackSubmitted', true);
    }
}
