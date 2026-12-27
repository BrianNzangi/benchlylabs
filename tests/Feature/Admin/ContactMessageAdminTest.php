<?php

use App\Models\ContactMessage;
use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(LazilyRefreshDatabase::class);

beforeEach(function () {
    $this->admin = User::factory()->admin()->create();
});

it('protects every admin message route', function () {
    $message = ContactMessage::factory()->create();

    $this->get('/admin/messages')->assertRedirect(route('admin.login'));
    $this->get("/admin/messages/{$message->id}")->assertRedirect(route('admin.login'));
    $this->post("/admin/messages/{$message->id}/read")->assertRedirect(route('admin.login'));
    $this->post("/admin/messages/{$message->id}/unread")->assertRedirect(route('admin.login'));
    $this->post("/admin/messages/{$message->id}/replied")->assertRedirect(route('admin.login'));
    $this->post("/admin/messages/{$message->id}/archive")->assertRedirect(route('admin.login'));
    $this->delete("/admin/messages/{$message->id}")->assertRedirect(route('admin.login'));

    $member = User::factory()->create();

    $this->actingAs($member)->get('/admin/messages')->assertForbidden();
    $this->actingAs($member)->get("/admin/messages/{$message->id}")->assertForbidden();
    $this->actingAs($member)->post("/admin/messages/{$message->id}/read")->assertForbidden();
    $this->actingAs($member)->delete("/admin/messages/{$message->id}")->assertForbidden();
});

it('lists messages newest first with filters, search, and an unread count', function () {
    $oldest = ContactMessage::factory()->create(['created_at' => now()->subDays(2), 'name' => 'Alice Brown', 'email' => 'alice@example.com']);
    $newest = ContactMessage::factory()->create(['created_at' => now(), 'name' => 'Zara Young', 'email' => 'zara@example.com']);
    $read = ContactMessage::factory()->read()->create(['created_at' => now()->subDay(), 'name' => 'Bob Read', 'email' => 'bob@example.com']);

    $this->actingAs($this->admin)->get('/admin/messages')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('admin/messages/index')
        ->has('messages.data', 3)
        ->where('messages.data.0.id', $newest->id)
        ->where('messages.data.1.id', $read->id)
        ->where('messages.data.2.id', $oldest->id)
        ->where('counts.total', 3)
        ->where('counts.new', 2)
        ->where('counts.read', 1)
        ->where('counts.replied', 0)
        ->where('counts.archived', 0)
        ->where('filters.status', '')
        ->where('filters.q', ''));

    $this->actingAs($this->admin)->get('/admin/messages?status=read')->assertInertia(fn (Assert $page) => $page
        ->has('messages.data', 1)
        ->where('messages.data.0.id', $read->id));

    $this->actingAs($this->admin)->get('/admin/messages?q=alice')->assertInertia(fn (Assert $page) => $page
        ->has('messages.data', 1)
        ->where('messages.data.0.id', $oldest->id));

    $this->actingAs($this->admin)->get('/admin/messages?q=example.com')->assertInertia(fn (Assert $page) => $page->has('messages.data', 3));
});

it('shows the full message detail', function () {
    $message = ContactMessage::factory()->create([
        'name' => 'Jane Doe',
        'email' => 'jane@example.com',
        'subject' => 'Privacy or legal request',
        'message' => "Line one.\nLine two.",
    ]);

    $this->actingAs($this->admin)->get("/admin/messages/{$message->id}")->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('admin/messages/show')
        ->where('message.id', $message->id)
        ->where('message.name', 'Jane Doe')
        ->where('message.email', 'jane@example.com')
        ->where('message.subject', 'Privacy or legal request')
        ->where('message.message', "Line one.\nLine two.")
        ->where('message.status', 'new'));
});

it('moves messages through read, unread, replied, and archived states', function () {
    $message = ContactMessage::factory()->create();

    $this->actingAs($this->admin)->post("/admin/messages/{$message->id}/read")->assertRedirect();
    expect($message->refresh()->status)->toBe('read')
        ->and($message->read_at)->not->toBeNull();

    $this->actingAs($this->admin)->post("/admin/messages/{$message->id}/unread")->assertRedirect();
    expect($message->refresh()->status)->toBe('new')
        ->and($message->read_at)->toBeNull();

    $this->actingAs($this->admin)->post("/admin/messages/{$message->id}/replied")->assertRedirect();
    expect($message->refresh()->status)->toBe('replied')
        ->and($message->replied_at)->not->toBeNull()
        ->and($message->read_at)->not->toBeNull();

    $this->actingAs($this->admin)->post("/admin/messages/{$message->id}/archive")->assertRedirect();
    expect($message->refresh()->status)->toBe('archived');
});

it('deletes a message immediately', function () {
    $message = ContactMessage::factory()->create();

    $this->actingAs($this->admin)->delete("/admin/messages/{$message->id}")
        ->assertRedirect(route('admin.messages.index'))
        ->assertSessionHas('status');

    expect(ContactMessage::query()->whereKey($message->id)->exists())->toBeFalse();
});

it('shares the unread count with the admin navigation', function () {
    ContactMessage::factory()->count(2)->create();
    ContactMessage::factory()->read()->create();

    $this->actingAs($this->admin)->get('/admin')->assertInertia(fn (Assert $page) => $page->where('unreadMessages', 2));

    $navigation = file_get_contents(resource_path('js/components/admin/admin-navigation.tsx'));
    $footer = file_get_contents(resource_path('js/components/layout/footer.tsx'));

    expect($navigation)
        ->toContain("label: 'Messages'", "href: '/admin/messages'", 'unreadMessages')
        ->and($footer)->toContain("label: 'Contact'", "href: '/contact'");
});

it('adds the contact page to the public sitemap', function () {
    $this->get('/sitemap.xml')->assertOk()->assertSee(url('/contact'), false);
});
