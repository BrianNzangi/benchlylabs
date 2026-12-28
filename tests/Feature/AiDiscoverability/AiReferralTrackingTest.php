<?php

use App\Models\AiReferral;
use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;

uses(LazilyRefreshDatabase::class);

it('records a visit referred by an AI assistant', function () {
    $this->get('/workspace/merge', ['referer' => 'https://chatgpt.com/c/abc'])->assertOk();

    $referral = AiReferral::query()->sole();

    expect($referral->source)->toBe('ChatGPT')
        ->and($referral->path)->toBe('workspace/merge')
        ->and($referral->hits)->toBe(1);
});

it('increments an existing aggregate instead of adding another row', function () {
    $this->get('/workspace/merge', ['referer' => 'https://www.chatgpt.com/'])->assertOk();
    $this->get('/workspace/merge', ['referer' => 'https://chatgpt.com/'])->assertOk();

    expect(AiReferral::query()->count())->toBe(1)
        ->and(AiReferral::query()->sole()->hits)->toBe(2);
});

it('records a campaign source when a visitor arrives without a referrer', function () {
    $this->get('/?utm_source=perplexity')->assertOk();

    expect(AiReferral::query()->sole()->source)->toBe('Perplexity');
});

it('ignores discovery files and other non-html responses', function () {
    $this->get('/llms.txt', ['referer' => 'https://chatgpt.com/'])->assertOk();
    $this->get('/sitemap.xml', ['referer' => 'https://chatgpt.com/'])->assertOk();

    expect(AiReferral::query()->count())->toBe(0);
});

it('ignores search traffic, prefetches and admin requests', function () {
    $admin = User::factory()->admin()->create();

    $this->get('/workspace/merge', ['referer' => 'https://www.google.com/'])->assertOk();
    $this->get('/workspace/merge', ['referer' => 'https://chatgpt.com/', 'Purpose' => 'prefetch'])->assertOk();
    $this->actingAs($admin)->get('/admin/ai-visibility', ['referer' => 'https://chatgpt.com/'])->assertOk();

    expect(AiReferral::query()->count())->toBe(0);
});
