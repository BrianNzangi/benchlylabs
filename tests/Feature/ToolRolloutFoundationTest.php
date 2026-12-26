<?php

it('builds a compact inline progress panel with rows and a success surface', function () {
    $source = file_get_contents(resource_path('js/components/tools/tool-progress-panel.tsx'));

    expect($source)
        ->not->toContain('createPortal', 'role="dialog"', 'aria-modal', 'document.body.style.overflow', 'Stepper')
        ->toContain('data-tool-progress', 'aria-live="polite"', 'scrollIntoView')
        ->toContain('ToolProgressItem', 'items = []', 'Download', 'In progress', 'processing ?', 'stage === \'uploading\'', 'stage === \'processing\'')
        ->toContain('result.downloadUrl', 'downloadLabel', 'onDownload', 'ttlMinutes')
        ->toContain('ToolResultWorkspace', 'actions', 'showSteps', 'tone={result.tone}');
});

it('builds upload progress from the shared progress primitive', function () {
    $progress = file_get_contents(resource_path('js/components/ui/progress.tsx'));
    $stage = file_get_contents(resource_path('js/components/tools/tool-single-file-stage.tsx'));
    $panel = file_get_contents(resource_path('js/components/tools/tool-progress-panel.tsx'));

    expect($progress)
        ->toContain('@base-ui/react/progress', 'ProgressPrimitive.Root', 'ProgressPrimitive.Track', 'ProgressPrimitive.Indicator', 'ProgressPrimitive.Label', 'ProgressPrimitive.Value');

    expect($stage)
        ->toContain('Progress', 'ProgressLabel', 'ProgressValue')
        ->not->toContain('<progress');

    expect($panel)
        ->toContain('Progress', 'ProgressLabel', 'Upload progress')
        ->not->toContain('<progress');

    foreach (['create', 'merge'] as $slug) {
        expect(file_get_contents(resource_path('js/pages/tools/pdf/'.$slug.'.tsx')))
            ->toContain('ProgressLabel')
            ->not->toContain('<progress');
    }
});

it('builds a shared result workspace with files, downloads, feedback and sharing', function () {
    $source = file_get_contents(resource_path('js/components/tools/tool-result-workspace.tsx'));

    expect($source)
        ->toContain('data-tool-result', 'data-result-primary', 'formatFileSize', 'downloadUrl', 'downloadAllUrl', 'files', 'expiresAt')
        ->toContain('actions', 'ttlMinutes', 'Private link')
        ->toContain("tone === 'success'", 'AlertTriangle', 'CheckCircle2')
        ->toContain('Download all', 'file.downloadUrl')
        ->toContain('ToolShareCard', 'savedBytes', 'savedPercent')
        ->not->toContain('ToolFeedbackCard');
});

it('moves feedback into a floating workspace widget with a modal form', function () {
    $widget = file_get_contents(resource_path('js/components/tools/tool-feedback-widget.tsx'));

    expect($widget)
        ->toContain('ToolFeedbackWidget', 'useForm', "'/tool-feedback'", 'Give feedback', 'Hide this button', 'Send feedback', 'aria-modal="true"', 'fixed bottom-5 right-5')
        ->toContain('setOpen(true)', 'setSubmitted(true)', 'setHidden(true)', 'aria-pressed');
});

it('builds a single-file stage from the drop zone, provider preview and inspection summary', function () {
    $source = file_get_contents(resource_path('js/components/tools/tool-single-file-stage.tsx'));
    $preview = file_get_contents(resource_path('js/components/tools/tool-file-preview.tsx'));

    expect($source)
        ->toContain('FileDropZone', 'ToolFilePreview', 'data-tool-upload', 'inspection')
        ->toContain('onChoose', 'onReplace', 'onRemove', 'progress', 'rotation', 'overlay', 'showPreview')
        ->toContain('Replace', 'Remove', 'aria-busy', 'size-11')
        ->and($preview)
        ->toContain('useOptionalPdfPreview', 'openPdfDocument', 'renderPdfPage', 'IntersectionObserver', 'FileText', 'rotate(')
        ->toContain('page = 1', 'page, 320')
        ->toContain('localDocument');
});

it('returns to the toolbar after a file finishes inspecting', function () {
    $helper = file_get_contents(resource_path('js/lib/scroll-to-toolbar.ts'));

    expect($helper)
        ->toContain('window.scrollTo', 'top: 0', 'prefers-reduced-motion');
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
        ->toContain('ToolSettingsSection', 'ToolOptionCards', 'ToolField', 'ToolSelectField', 'ToolInlineNotice', 'ToolSummaryLine')
        ->toContain('type="radio"', 'fieldset', 'legend', 'has-[:focus-visible]')
        ->toContain("tone === 'red'", 'role="status"', 'aria-live="polite"')
        ->toContain('brand:', 'emerald:', 'amber:', 'red:');
});

it('uses shadcn select primitives for tool selects', function () {
    $source = file_get_contents(resource_path('js/components/tools/tool-settings.tsx'));

    expect($source)
        ->toContain('ToolSelectField', 'SelectTrigger', 'SelectContent', 'SelectItem', 'SelectValue')
        ->not->toContain('NativeSelect');
});

it('ships supporting content blocks that use native disclosure elements', function () {
    $source = file_get_contents(resource_path('js/components/tools/tool-supporting-content.tsx'));

    expect($source)
        ->toContain('ToolHowTo', 'ToolWhatItDoes', 'ToolLimits', 'ToolUses', 'ToolFaq')
        ->toContain('<details', '<summary', 'Frequently asked questions')
        ->toContain('mx-auto max-w-3xl space-y-5');
});

it('uses the shared inline panel for merge and create', function () {
    $merge = file_get_contents(resource_path('js/pages/tools/pdf/merge.tsx'));
    $create = file_get_contents(resource_path('js/pages/tools/pdf/create.tsx'));

    expect($merge)
        ->toContain('ToolProgressPanel', 'FileWorkflowActions', 'MergeFileGrid', 'MergePagesView', 'ToolWorkbench')
        ->not->toContain('MergeProgressDialog', 'FileResult')
        ->and($create)
        ->toContain('ToolProgressPanel', 'FileWorkflowActions', 'CreatePdfToolbar', 'CreatePdfCanvas', 'ToolWorkbench')
        ->not->toContain('FileResult');
});
