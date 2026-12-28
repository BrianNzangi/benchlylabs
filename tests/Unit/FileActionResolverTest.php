<?php

use App\Support\Tools\FileActionResolver;

it('resolves enabled PDF actions with deterministic groups and no same-format outputs', function () {
    $manifest = app(FileActionResolver::class)->manifest();

    expect(array_keys($manifest))->toBe(['pdf', 'jpg', 'docx'])
        ->and(collect($manifest['pdf']['groups'])->pluck('key')->all())->toBe(['convert', 'edit', 'optimize', 'security', 'extract'])
        ->and(collect($manifest['pdf']['groups'])->pluck('label')->all())->toBe(['Convert', 'Edit', 'Compress and optimize', 'Protect', 'Extract'])
        ->and(collect($manifest['pdf']['groups'])->flatMap(fn (array $group) => $group['actions'])->pluck('toolId'))->toContain('merge-pdf')
        ->and(collect($manifest['jpg']['groups'])->flatMap(fn (array $group) => $group['actions'])->pluck('outputFormat')->all())->toBe(['pdf'])
        ->and($manifest['docx']['groups'][0]['actions'][0]['toolId'])->toBe('word-to-pdf')
        ->and($manifest['docx']['groups'][0]['actions'][0]['workflowEnabled'])->toBeTrue()
        ->and(collect($manifest['pdf']['groups'])->flatMap(fn (array $group) => $group['actions'])->firstWhere('toolId', 'pdf-to-jpg')['workflowEnabled'])->toBeTrue();
});

it('exposes only safe public action metadata', function () {
    $action = app(FileActionResolver::class)->manifest()['pdf']['groups'][0]['actions'][0];

    expect(array_keys($action))->toEqualCanonicalizing(['toolId', 'toolName', 'route', 'icon', 'iconUrl', 'iconBackground', 'artworkUrl', 'processing', 'operation', 'group', 'priority', 'outputFormat', 'label', 'workflowEnabled'])
        ->and(json_encode($action))->not->toContain('storage', 'binary', 'command', 'capability');
});
