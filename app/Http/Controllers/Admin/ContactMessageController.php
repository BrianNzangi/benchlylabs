<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ContactMessage;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

final class ContactMessageController extends Controller
{
    public function index(Request $request): Response
    {
        return Inertia::render('admin/messages/index', [
            'admin' => $request->user(),
            ...$this->inboxData($request),
        ]);
    }

    public function show(Request $request, ContactMessage $message): Response
    {
        return Inertia::render('admin/messages/show', [
            'admin' => $request->user(),
            ...$this->inboxData($request),
            'message' => [
                'id' => $message->getKey(),
                'name' => $message->name,
                'email' => $message->email,
                'subject' => $message->subject,
                'message' => $message->message,
                'status' => $message->status,
                'read_at' => $message->read_at?->toIso8601String(),
                'replied_at' => $message->replied_at?->toIso8601String(),
                'created_at' => $message->created_at?->toIso8601String(),
            ],
        ]);
    }

    /** @return array<string, mixed> */
    private function inboxData(Request $request): array
    {
        $status = $request->string('status')->toString();
        $search = trim($request->string('q')->toString());

        $messages = ContactMessage::query()
            ->when(in_array($status, ContactMessage::STATUSES, true), fn ($query) => $query->where('status', $status))
            ->when($search !== '', function ($query) use ($search): void {
                $like = '%'.addcslashes($search, '%_\\').'%';

                $query->where(fn ($query) => $query
                    ->where('name', 'like', $like)
                    ->orWhere('email', 'like', $like)
                    ->orWhere('subject', 'like', $like));
            })
            ->latest('created_at')
            ->latest('id')
            ->paginate(20)
            ->withQueryString()
            ->through(fn (ContactMessage $message): array => [
                'id' => $message->getKey(),
                'name' => $message->name,
                'email' => $message->email,
                'subject' => $message->subject,
                'status' => $message->status,
                'created_at' => $message->created_at?->toIso8601String(),
            ]);

        $statusCounts = ContactMessage::query()
            ->selectRaw('status, count(*) as aggregate')
            ->groupBy('status')
            ->pluck('aggregate', 'status')
            ->map(fn (mixed $value): int => (int) $value)
            ->all();

        return [
            'messages' => $messages,
            'filters' => ['status' => $status, 'q' => $search],
            'counts' => [
                'total' => array_sum($statusCounts),
                'new' => $statusCounts[ContactMessage::STATUS_NEW] ?? 0,
                'read' => $statusCounts[ContactMessage::STATUS_READ] ?? 0,
                'replied' => $statusCounts[ContactMessage::STATUS_REPLIED] ?? 0,
                'archived' => $statusCounts[ContactMessage::STATUS_ARCHIVED] ?? 0,
            ],
        ];
    }

    public function markRead(ContactMessage $message): RedirectResponse
    {
        $message->update(['status' => ContactMessage::STATUS_READ, 'read_at' => $message->read_at ?? now()]);

        return back()->with('status', 'Message marked as read.');
    }

    public function markUnread(ContactMessage $message): RedirectResponse
    {
        $message->update(['status' => ContactMessage::STATUS_NEW, 'read_at' => null]);

        return back()->with('status', 'Message marked as unread.');
    }

    public function markReplied(ContactMessage $message): RedirectResponse
    {
        $message->update([
            'status' => ContactMessage::STATUS_REPLIED,
            'read_at' => $message->read_at ?? now(),
            'replied_at' => now(),
        ]);

        return back()->with('status', 'Message marked as replied.');
    }

    public function archive(ContactMessage $message): RedirectResponse
    {
        $message->update(['status' => ContactMessage::STATUS_ARCHIVED]);

        return back()->with('status', 'Message archived.');
    }

    public function destroy(ContactMessage $message): RedirectResponse
    {
        $message->delete();

        return redirect()->route('admin.messages.index')->with('status', 'Message deleted.');
    }
}
