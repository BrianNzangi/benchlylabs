<?php

use App\Support\Tools\ToolCategory;
use App\Support\Tools\ToolFunction;
use App\Support\Tools\ToolRegistry;

beforeEach(fn () => $this->registry = new ToolRegistry);

it('retrieves public, featured and category tools', function () {
    expect($this->registry->enabled())->toHaveCount(19)
        ->and($this->registry->featured())->toHaveCount(13)
        ->and($this->registry->byCategory(ToolCategory::Pdf))->toHaveCount(16)
        ->and($this->registry->byCategory(ToolCategory::Documents))->toHaveCount(3)
        ->and($this->registry->categoryHasEnabledTools(ToolCategory::Pdf))->toBeTrue()
        ->and($this->registry->categoryHasEnabledTools(ToolCategory::Documents))->toBeTrue()
        ->and($this->registry->all()->pluck('category')->unique()->values()->all())->toBe([ToolCategory::Pdf, ToolCategory::Documents]);
});

it('registers the document generators with public metadata', function () {
    $documents = $this->registry->byCategory(ToolCategory::Documents);

    expect($documents->pluck('id')->values()->all())->toBe([
        'invoice-generator',
        'receipt-generator',
        'quotation-generator',
    ])
        ->and($documents->where('enabled', true))->toHaveCount(3)
        ->and($documents->pluck('functionGroup')->unique()->values()->all())->toBe([ToolFunction::Create])
        ->and($documents->map(fn ($tool) => $tool->route())->values()->all())->toBe([
            '/workspace/invoice-generator',
            '/workspace/receipt-generator',
            '/workspace/quotation-generator',
        ]);

    foreach ($documents as $tool) {
        expect($tool->seoTitle)->toContain('Benchly Labs')
            ->and($tool->processing)->toBe('server');
    }

    expect($this->registry->findPublicBySlug(ToolCategory::Documents, 'invoice-generator')?->name)->toBe('Invoice Generator');
});

it('resolves tools by id and slug', function () {
    expect($this->registry->find('merge-pdf')?->slug)->toBe('merge')
        ->and($this->registry->findBySlug(ToolCategory::Pdf, 'merge')?->name)->toBe('Merge PDF')
        ->and($this->registry->find('missing'))->toBeNull();
});

it('excludes disabled tools from public lookup and related results', function () {
    expect($this->registry->findPublicBySlug(ToolCategory::Pdf, 'compress'))->not->toBeNull()
        ->and($this->registry->findPublicBySlug(ToolCategory::Pdf, 'from-jpg'))->not->toBeNull();
    $merge = $this->registry->find('merge-pdf');
    expect($this->registry->related($merge))->toHaveCount(3)
        ->each(fn ($tool) => $tool->enabled->toBeTrue()->category->toBe(ToolCategory::Pdf))
        ->and($this->registry->related($merge)->pluck('id'))->not->toContain('merge-pdf');

    $invoice = $this->registry->find('invoice-generator');
    expect($this->registry->related($invoice))->toHaveCount(2)
        ->each(fn ($tool) => $tool->category->toBe(ToolCategory::Documents));
});

it('groups PDF tools by function in deterministic order without duplicates', function () {
    $groups = $this->registry->catalogGroups(ToolCategory::Pdf);

    expect($groups->pluck('id')->all())->toBe(['convert', 'edit', 'optimize', 'security', 'extract'])
        ->and($groups->pluck('name')->all())->toBe(['Convert', 'Edit', 'Compress and optimize', 'Protect', 'Extract'])
        ->and($groups->flatMap(fn (array $group) => $group['tools'])->pluck('id')->sort()->values()->all())
        ->toBe($this->registry->byCategory(ToolCategory::Pdf)->pluck('id')->sort()->values()->all());
});

it('groups document generators under the create function', function () {
    $groups = $this->registry->catalogGroups(ToolCategory::Documents);

    expect($groups->pluck('id')->all())->toBe(['create'])
        ->and($groups->first()['tools'])->toHaveCount(3);
});

it('assigns every enabled tool to exactly one catalog group', function () {
    $groupedIds = $this->registry->catalogGroups(ToolCategory::Pdf)->flatMap(fn (array $group) => $group['tools'])->pluck('id');

    expect($groupedIds->duplicates())->toBeEmpty()
        ->and($groupedIds)->toHaveCount($this->registry->byCategory(ToolCategory::Pdf)->count());
});
