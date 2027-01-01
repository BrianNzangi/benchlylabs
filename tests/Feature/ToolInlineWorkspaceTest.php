<?php

$toolPages = ['compress', 'create', 'delete-pages', 'extract-pages', 'from-jpg', 'from-word', 'merge', 'ocr', 'page-numbers', 'protect', 'rotate', 'split', 'to-jpg', 'to-word', 'unlock', 'watermark'];
$readTool = fn (string $slug): string => file_get_contents(resource_path('js/pages/tools/pdf/'.$slug.'.tsx'));

it('renders every tool conversion inline instead of in a modal', function () use ($toolPages, $readTool) {
    foreach ($toolPages as $slug) {
        expect($readTool($slug))
            ->toContain('ToolProgressPanel')
            ->not->toContain('ToolProgressDialog', 'createPortal', 'showResultAd={false}');
    }
});

it('uses the shared homepage drop zone across upload tools', function () use ($readTool) {
    $singleFile = ['compress', 'delete-pages', 'extract-pages', 'from-word', 'ocr', 'page-numbers', 'protect', 'rotate', 'split', 'to-jpg', 'to-word', 'unlock', 'watermark'];

    foreach ($singleFile as $slug) {
        expect($readTool($slug))->toContain('ToolSingleFileStage');
    }

    foreach (['merge', 'from-jpg'] as $slug) {
        expect($readTool($slug))
            ->toContain('FileDropZone')
            ->toContain('variant="hero"')
            ->not->toContain('PdfDropzone', 'JpgDropzone');
    }

    expect(file_exists(resource_path('js/components/tools/pdf/pdf-dropzone.tsx')))->toBeFalse()
        ->and(file_exists(resource_path('js/components/tools/pdf/jpg-dropzone.tsx')))->toBeFalse();
});

it('defines the homepage hero presentation once in the shared drop zone', function () {
    $dropZone = file_get_contents(resource_path('js/components/tools/file-drop-zone.tsx'));
    $stage = file_get_contents(resource_path('js/components/tools/tool-single-file-stage.tsx'));

    expect($dropZone)
        ->toContain("variant?: 'hero' | 'default'", 'hero', 'upload-file.png', 'Upload your file', 'drop or paste a file here')
        ->and($stage)
        ->toContain('FileDropZone', 'variant="hero"')
        ->not->toContain('title="Drop your DOCX here"', 'actionLabel="Choose File"');
});

it('keeps the inline panel free of modal behaviour and page-locking', function () {
    $panel = file_get_contents(resource_path('js/components/tools/tool-progress-panel.tsx'));

    expect($panel)
        ->toContain('data-tool-progress', 'aria-live="polite"', 'scrollIntoView', 'ToolResultWorkspace', 'toolId')
        ->not->toContain('createPortal', 'aria-modal', 'document.body.style.overflow', 'role="dialog"');
});

it('completes the success state with the redesigned result workspace and result sidebar', function () {
    $workspace = file_get_contents(resource_path('js/components/tools/tool-result-workspace.tsx'));
    $sidebar = file_get_contents(resource_path('js/components/tools/tool-result-sidebar.tsx'));
    $feedback = file_get_contents(resource_path('js/components/tools/tool-feedback-widget.tsx'));
    $resultActions = file_get_contents(resource_path('js/components/tools/result-file-actions.tsx'));
    $shareWidget = file_get_contents(resource_path('js/components/tools/tool-share-widget.tsx'));

    expect($workspace)
        ->toContain('data-tool-result', 'data-result-primary', 'Select All', 'Keep editing', 'New task', 'Delete my files', 'Search result files', 'List view', 'Grid view', 'relatedTools', 'ResultFileActions', 'data-result-saved', 'ToolShareWidget', '<div className="-mt-4 empty:hidden"><AdSlot placement="tool-top"')
        ->toContain('savedPercent', 'savedBytes')
        ->toContain('max-w-4xl')
        ->not->toContain('Let friends in on the secret and share your new favorite tool.')
        ->toContain('aria-label="Use the PDF in another app"', 'Continue to...', 'File type', "'All types'", "'Images'", "'Vector'", "'Videos'", "'Audio'", "'Documents'", "'Fonts'", "'Other'", 'suggestionTones')
        ->not->toContain('ToolShareCard', 'ToolFeedbackCard', 'See every app that works with your document', 'See more', '>Action<')
        ->and($resultActions)
        ->toContain('File actions', 'View', 'Info', 'Download', 'Open with', 'More apps', 'Remove from list', 'relatedTools', 'allAppsRoute', 'rounded-lg border bg-white text-slate-500 shadow-sm')
        ->and($shareWidget)
        ->toContain('aria-label="Want to support us?"', 'fixed bottom-19 right-5', 'bg-brand-primary', 'Popover', 'Share this tool', 'Share on ${link.label}', 'SocialFacebookIcon', 'SocialXIcon', 'SocialLinkedInIcon')
        ->and($sidebar)
        ->toContain('ToolResultSidebar', 'Keep editing', 'New task', 'Delete my files', 'Merged into one PDF')
        ->not->toContain('Download what you want to keep', 'Files here are removed after')
        ->not->toContain('Use the PDF in another app', 'Want to support us?')
        ->and($feedback)
        ->toContain('useForm', "'/tool-feedback'", 'rating', 'aria-pressed', 'fixed bottom-5 right-5', 'Give feedback', 'createPortal', 'Thanks for the feedback.')
        ->not->toContain('Hide this button', 'Help us improve', 'Every note helps us make Benchly Labs');

    $social = file_get_contents(resource_path('js/components/social-icons.tsx'));

    expect($social)
        ->toContain('SocialFacebookIcon', 'SocialLinkedInIcon', 'SocialXIcon', '#0866ff', '#ffffff', '#0a66c2', 'fill="currentColor"', 'M39.2,0h7.6L30.2,19.1');
});
