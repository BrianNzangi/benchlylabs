<?php

use Illuminate\Support\Facades\File;

$pdfTools = ['compress', 'create', 'delete-pages', 'extract-pages', 'from-jpg', 'from-word', 'merge', 'ocr', 'page-numbers', 'protect', 'rotate', 'split', 'to-jpg', 'to-word', 'unlock', 'watermark'];

$read = fn (string $relative): string => file_get_contents(resource_path('js/pages/tools/'.$relative));

it('keeps every operational PDF tool on the shared workbench shell', function () use ($pdfTools, $read) {
    foreach ($pdfTools as $slug) {
        $source = $read('pdf/'.$slug.'.tsx');

        expect($source)
            ->toContain('ToolWorkbench')
            ->not->toContain('ToolPageShell')
            ->not->toContain('FileToolWorkspace');
    }
});

it('wires the memory-only handoff and inline success controls into single-file tools', function () use ($read) {
    $singleFile = ['delete-pages', 'extract-pages', 'ocr', 'page-numbers', 'protect', 'rotate', 'to-jpg', 'unlock', 'watermark'];

    foreach ($singleFile as $slug) {
        $source = $read('pdf/'.$slug.'.tsx');
        expect($source)->toContain('ToolProgressPanel')
            ->and($source)->toMatch('/FileWorkflowHandoff|claimFileHandoff/')
            ->and($source)->not->toContain('FileWorkflowActions', 'FileResult', 'FileMultiResult', 'Change action', 'startAgainLabel');
    }

    expect($read('pdf/split.tsx'))
        ->toContain('FileWorkflowHandoff', 'ToolProgressPanel')
        ->not->toContain('FileWorkflowActions', 'Split another PDF', 'Change action')
        ->and($read('pdf/to-word.tsx'))
        ->toContain('FileWorkflowHandoff', 'ToolProgressPanel')
        ->not->toContain('FileWorkflowActions', 'Convert another PDF', 'Change action')
        ->and($read('pdf/from-word.tsx'))
        ->toContain('ToolProgressPanel')
        ->not->toContain('FileWorkflowActions', 'Convert another DOCX', 'Change action');
});

it('keeps workflow action footers out of every PDF tool page', function () use ($pdfTools, $read) {
    foreach ($pdfTools as $slug) {
        expect($read('pdf/'.$slug.'.tsx'))
            ->not->toContain('FileWorkflowActions', 'startAgainLabel', 'Change action')
            ->not->toMatch('/actions=\{<FileWorkflowActions/');
    }
});

it('keeps multi-file destinations on deliberate Start Again only', function () use ($read) {
    $merge = $read('pdf/merge.tsx');
    expect($merge)->toContain('FileWorkflowHandoff', 'ToolProgressPanel')
        ->and($merge)->toContain('addFiles')
        ->and($merge)->not->toContain('FileWorkflowActions', 'FileResult', 'Change action', 'startAgainLabel')
        ->and($read('pdf/from-jpg.tsx'))
        ->toContain('ToolProgressPanel', 'addFiles')
        ->not->toContain('FileWorkflowActions', 'FileResult', 'Change action');
});

it('never sends protection passwords into analytics', function () use ($read) {
    foreach (['protect', 'unlock'] as $slug) {
        $source = $read('pdf/'.$slug.'.tsx');
        expect(preg_match('/track\([^)]*password/i', $source))->toBe(0)
            ->and($source)->not->toContain('setFileHandoff');
    }
});

it('does not import the legacy shell from any page', function () {
    foreach (File::allFiles(resource_path('js/pages')) as $file) {
        $source = file_get_contents($file->getPathname());

        expect($source)
            ->not->toContain('ToolPageShell')
            ->not->toContain('FileToolWorkspace');
    }
});
