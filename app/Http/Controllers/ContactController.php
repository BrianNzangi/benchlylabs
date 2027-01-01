<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreContactMessageRequest;
use App\Mail\ContactMessageReceived;
use App\Models\ContactMessage;
use App\Services\Seo\OpenGraphSettings;
use App\Support\Seo\CanonicalUrl;
use App\Support\Seo\SeoData;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\RateLimiter;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

final class ContactController extends Controller
{
    private const SUCCESS_MESSAGE = 'Thanks — your message has been sent. We usually reply within two business days.';

    public function __construct(private readonly OpenGraphSettings $openGraph) {}

    public function show(): Response
    {
        return Inertia::render('contact', [
            'seo' => (new SeoData(
                'Contact Benchly Labs | Benchly Labs',
                'Contact Benchly Labs about privacy, advertising, bugs, feedback, or general questions about our free PDF and document tools.',
                CanonicalUrl::to('/contact'),
                image: $this->openGraph->defaultImage(),
            ))->toArray(),
            'subjects' => array_values((array) config('contact.subjects')),
        ]);
    }

    public function store(StoreContactMessageRequest $request): RedirectResponse
    {
        $data = $request->validated();

        if (trim((string) ($data['website'] ?? '')) !== '') {
            return redirect()->route('contact')->with('status', self::SUCCESS_MESSAGE);
        }

        if (! $this->passedTimeTrap((int) $data['started_at'])) {
            return back()->withErrors(['form' => 'Please take a moment to review your message, then try again.'])->withInput();
        }

        if (! $this->withinRateLimit($request, $data['email'])) {
            return back()->withErrors(['form' => 'Too many messages were sent from this browser or email address. Please try again in '.config('contact.rate_window_minutes').' minutes.'])->withInput();
        }

        $message = ContactMessage::create([
            'name' => $data['name'],
            'email' => $data['email'],
            'subject' => $data['subject'],
            'message' => $data['message'],
            'status' => ContactMessage::STATUS_NEW,
        ]);

        try {
            Mail::to(config('contact.notification_address'))->send(new ContactMessageReceived($message));

            return redirect()->route('contact')->with('status', self::SUCCESS_MESSAGE);
        } catch (Throwable $exception) {
            Log::error('Contact notification email failed.', [
                'contact_message_id' => $message->getKey(),
                'exception' => $exception::class,
            ]);

            return redirect()->route('contact')->with('status', 'Thanks — your message has been saved. We could not send an automatic notification, so you can also email '.config('contact.fallback_address').' if you need a faster response.');
        }
    }

    private function passedTimeTrap(int $startedAt): bool
    {
        if ($startedAt <= 0) {
            return false;
        }

        $elapsed = now()->getTimestampMs() - $startedAt;

        return $elapsed >= max(0, (int) config('contact.min_seconds')) * 1000;
    }

    private function withinRateLimit(Request $request, string $email): bool
    {
        $limit = max(1, (int) config('contact.rate_limit'));
        $decay = max(1, (int) config('contact.rate_window_minutes')) * 60;
        $ipKey = 'contact:ip:'.($request->ip() ?? 'unknown');
        $emailKey = 'contact:email:'.hash('sha256', $email);

        if (RateLimiter::tooManyAttempts($ipKey, $limit) || RateLimiter::tooManyAttempts($emailKey, $limit)) {
            return false;
        }

        RateLimiter::hit($ipKey, $decay);
        RateLimiter::hit($emailKey, $decay);

        return true;
    }
}
