<?php

use App\Mail\ContactMessageReceived;
use App\Models\ContactMessage;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Mail\Events\MessageSending;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Schema;
use Inertia\Testing\AssertableInertia as Assert;

uses(LazilyRefreshDatabase::class);

function contactPayload(array $overrides = []): array
{
    return [
        'name' => 'Jane Doe',
        'email' => 'jane@example.com',
        'subject' => 'General enquiry',
        'message' => 'Hello, I need help with a PDF.',
        'consent' => true,
        'website' => '',
        'started_at' => now()->subSeconds(10)->getTimestampMs(),
        ...$overrides,
    ];
}

it('renders the contact page with seo metadata and subjects', function () {
    $this->get('/contact')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('contact')
        ->where('seo.title', 'Contact Benchly Labs | Benchly Labs')
        ->where('seo.canonical', url('/contact'))
        ->has('subjects', 5)
        ->missing('contactEmail')
        ->missing('notificationAddress'));
});

it('clears the form after a successful submission and announces it in a dismissible modal', function () {
    $source = file_get_contents(resource_path('js/pages/contact.tsx'));

    expect($source)
        ->toContain('onSuccess')
        ->toContain('form.reset()')
        ->toContain("form.setData('started_at', Date.now())")
        ->toContain('aria-modal="true"')
        ->toContain('SUCCESS_DISMISS_SECONDS = 5')
        ->toContain('Closing in {secondsLeft}s')
        ->toContain('setInterval')
        ->toContain('disabled={form.processing || !canSubmit}')
        ->not->toContain('We usually reply within two business days.</p>');
});

it('stores valid messages and emails the notification address with a reply-to', function () {
    Mail::fake();

    $this->post('/contact', contactPayload())
        ->assertRedirect(route('contact'))
        ->assertSessionHas('status');

    $message = ContactMessage::query()->firstOrFail();

    expect($message->name)->toBe('Jane Doe')
        ->and($message->email)->toBe('jane@example.com')
        ->and($message->subject)->toBe('General enquiry')
        ->and($message->status)->toBe(ContactMessage::STATUS_NEW)
        ->and($message->read_at)->toBeNull();

    Mail::assertSent(ContactMessageReceived::class, fn (ContactMessageReceived $mail): bool => $mail->hasTo(config('contact.notification_address'))
        && $mail->hasReplyTo('jane@example.com')
        && $mail->contactMessage->is($message));
});

it('validates the form and preserves submitted input', function () {
    $this->post('/contact', [
        'name' => 'Jane Doe',
        'email' => 'not-an-email',
        'subject' => 'Unknown subject',
        'message' => '',
        'consent' => false,
        'started_at' => now()->subSeconds(10)->getTimestampMs(),
    ])->assertSessionHasErrors(['email', 'subject', 'message', 'consent'])
        ->assertSessionHasInput('name', 'Jane Doe');

    expect(ContactMessage::query()->count())->toBe(0);
});

it('silently rejects honeypot submissions without storing them', function () {
    Mail::fake();

    $this->post('/contact', contactPayload(['website' => 'https://spam.example']))
        ->assertRedirect(route('contact'))
        ->assertSessionHas('status');

    expect(ContactMessage::query()->count())->toBe(0);
    Mail::assertNothingSent();
});

it('rejects submissions completed faster than the time trap', function () {
    $this->post('/contact', contactPayload(['started_at' => now()->getTimestampMs()]))
        ->assertSessionHasErrors('form');

    expect(ContactMessage::query()->count())->toBe(0);
});

it('rate limits submissions per ip address', function () {
    Mail::fake();
    config(['contact.rate_limit' => 2, 'contact.rate_window_minutes' => 15]);

    $this->post('/contact', contactPayload())->assertRedirect(route('contact'));
    $this->post('/contact', contactPayload())->assertRedirect(route('contact'));
    $this->post('/contact', contactPayload())->assertSessionHasErrors('form');

    expect(ContactMessage::query()->count())->toBe(2);
});

it('rate limits submissions per email address across ip addresses', function () {
    Mail::fake();
    config(['contact.rate_limit' => 1, 'contact.rate_window_minutes' => 15]);

    $this->post('/contact', contactPayload())->assertRedirect(route('contact'));

    $this->withServerVariables(['REMOTE_ADDR' => '10.20.30.40'])
        ->post('/contact', contactPayload())
        ->assertSessionHasErrors('form');

    expect(ContactMessage::query()->count())->toBe(1);
});

it('still stores the message and offers a fallback when mail fails', function () {
    Event::listen(MessageSending::class, fn () => throw new RuntimeException('Mail is unavailable.'));

    $this->post('/contact', contactPayload())
        ->assertRedirect(route('contact'))
        ->assertSessionHas('status', fn (string $status): bool => str_contains($status, config('contact.fallback_address')));

    expect(ContactMessage::query()->count())->toBe(1);
});

it('stores no tracking identifiers on contact messages', function () {
    $columns = Schema::getColumnListing('contact_messages');

    expect($columns)->not->toContain('ip_address', 'ip', 'user_agent', 'session_id');
});

it('deletes contact messages after the configured retention period', function () {
    $old = ContactMessage::factory()->create(['created_at' => now()->subDays(400), 'updated_at' => now()->subDays(400)]);
    $recent = ContactMessage::factory()->create(['created_at' => now()->subDays(10), 'updated_at' => now()->subDays(10)]);

    $this->artisan('contact:cleanup')->assertSuccessful();

    expect(ContactMessage::query()->whereKey($old->id)->exists())->toBeFalse()
        ->and(ContactMessage::query()->whereKey($recent->id)->exists())->toBeTrue();
});

it('honours a configurable retention period', function () {
    config(['contact.retention_days' => 30]);
    $message = ContactMessage::factory()->create(['created_at' => now()->subDays(45), 'updated_at' => now()->subDays(45)]);

    $this->artisan('contact:cleanup')->assertSuccessful();

    expect(ContactMessage::query()->whereKey($message->id)->exists())->toBeFalse();
});
