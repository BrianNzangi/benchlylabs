<?php

it('builds a reusable progress dialog with focus handling, a stepper and a success surface', function () {
    $source = file_get_contents(resource_path('js/components/tools/tool-progress-dialog.tsx'));

    expect($source)
        ->toContain('createPortal', 'role="dialog"', 'aria-modal="true"', 'aria-labelledby', 'aria-describedby')
        ->toContain("event.key === 'Escape'", 'canClose', 'document.body.style.overflow', 'previousFocus')
        ->toContain("event.key !== 'Tab'", 'querySelectorAll<HTMLElement>', '[data-tool-result], [data-tool-upload]')
        ->toContain('Stepper', 'StepperIndicator', 'StepperSeparator', 'orientation="vertical"')
        ->toContain('result.downloadUrl', 'downloadLabel', 'onDownload', 'ttlMinutes')
        ->toContain('ToolResultSummary', 'actions', 'showSteps', 'tone={result.tone}')
        ->toContain('stage === \'uploading\'', 'stage === \'processing\'');
});

it('builds a shared success summary that keeps results inside the dialog', function () {
    $source = file_get_contents(resource_path('js/components/tools/tool-result-summary.tsx'));

    expect($source)
        ->toContain('data-tool-result', 'formatFileSize', 'downloadUrl', 'downloadAllUrl', 'files', 'expiresAt')
        ->toContain('actions', 'ttlMinutes', 'Private link')
        ->toContain("tone === 'success'", 'AlertTriangle', 'CheckCircle2')
        ->toContain('Download all', 'file.downloadUrl');
});

it('builds a single-file stage from the drop zone, provider preview and inspection summary', function () {
    $source = file_get_contents(resource_path('js/components/tools/tool-single-file-stage.tsx'));
    $preview = file_get_contents(resource_path('js/components/tools/tool-file-preview.tsx'));

    expect($source)
        ->toContain('FileDropZone', 'ToolFilePreview', 'data-tool-upload', 'inspection')
        ->toContain('onChoose', 'onReplace', 'onRemove', 'progress', 'rotation', 'overlay', 'showPreview')
        ->toContain('Replace file', 'Remove')
        ->and($preview)
        ->toContain('useOptionalPdfPreview', 'openPdfDocument', 'renderPdfPage', 'IntersectionObserver', 'FileText', 'rotate(')
        ->toContain('localDocument');
});

it('exposes an optional preview hook so a missing provider cannot blank a page', function () {
    $provider = file_get_contents(resource_path('js/components/tools/pdf/pdf-preview-provider.tsx'));

    expect($provider)
        ->toContain('useOptionalPdfPreview', 'createContext<PdfPreviewContextValue | null>(null)')
        ->toContain('usePdfPreview must be used within a PdfPreviewProvider');
});

it('exposes accessible settings primitives with brand and status tones', function () {
    $source = file_get_contents(resource_path('js/components/tools/tool-settings.tsx'));

    expect($source)
        ->toContain('ToolSettingsSection', 'ToolOptionCards', 'ToolField', 'ToolInlineNotice', 'ToolSummaryLine')
        ->toContain('type="radio"', 'fieldset', 'legend', 'has-[:focus-visible]')
        ->toContain("tone === 'red'", 'role="status"', 'aria-live="polite"')
        ->toContain('brand:', 'emerald:', 'amber:', 'red:');
});

it('ships supporting content blocks that use native disclosure elements', function () {
    $source = file_get_contents(resource_path('js/components/tools/tool-supporting-content.tsx'));

    expect($source)
        ->toContain('ToolHowTo', 'ToolWhatItDoes', 'ToolLimits', 'ToolUses', 'ToolFaq')
        ->toContain('<details', '<summary', 'Frequently asked questions')
        ->toContain('mx-auto max-w-3xl space-y-5');
});

it('uses the shared success dialog for merge and create', function () {
    $merge = file_get_contents(resource_path('js/pages/tools/pdf/merge.tsx'));
    $create = file_get_contents(resource_path('js/pages/tools/pdf/create.tsx'));

    expect($merge)
        ->toContain('ToolProgressDialog', 'FileWorkflowActions', 'MergeFileGrid', 'MergePagesView', 'ToolWorkbench')
        ->not->toContain('MergeProgressDialog', 'FileResult')
        ->and($create)
        ->toContain('ToolProgressDialog', 'FileWorkflowActions', 'CreatePdfToolbar', 'CreatePdfCanvas', 'ToolWorkbench')
        ->not->toContain('FileResult');
});
