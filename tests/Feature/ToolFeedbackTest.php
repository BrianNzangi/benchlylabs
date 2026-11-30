<?php

use App\Models\ToolFeedback;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;

uses(LazilyRefreshDatabase::class);

it('stores feedback for a valid tool and rating', function () {
    $this->post('/tool-feedback', [
        'tool' => 'compress-pdf',
        'rating' => 5,
        'comment' => 'Fast and simple.',
    ])->assertRedirect();

    $feedback = ToolFeedback::query()->sole();

    expect($feedback->tool)->toBe('compress-pdf')
        ->and($feedback->rating)->toBe(5)
        ->and($feedback->comment)->toBe('Fast and simple.');
});

it('stores an empty comment as null', function () {
    $this->post('/tool-feedback', [
        'tool' => 'merge-pdf',
        'rating' => 4,
        'comment' => '   ',
    ])->assertRedirect();

    expect(ToolFeedback::query()->sole()->comment)->toBeNull();
});

it('rejects an unknown tool and an out-of-range rating', function () {
    $this->post('/tool-feedback', [
        'tool' => 'not-a-tool',
        'rating' => 9,
    ])->assertSessionHasErrors(['tool', 'rating']);

    expect(ToolFeedback::count())->toBe(0);
});

it('silently accepts the honeypot without storing feedback', function () {
    $this->post('/tool-feedback', [
        'tool' => 'compress-pdf',
        'rating' => 5,
        'website' => 'https://spam.example',
    ])->assertRedirect();

    expect(ToolFeedback::count())->toBe(0);
});
