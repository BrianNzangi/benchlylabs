<?php

it('renders the merge workbench with the reference toolbar and floating ad', function () {
    $source = file_get_contents(resource_path('js/pages/tools/pdf/merge.tsx'));

    expect($source)
        ->toContain('ToolWorkbench', 'MergeFileGrid', 'MergePagesView', 'ToolSegmentedControl', 'PdfPreviewProvider')
        ->toContain('Add files', 'Sort', 'Rotate', 'Pages', 'Files')
        ->toContain('FloatingInterstitial', 'tool-interstitial', 'showHeader={false}', 'privacyTtlMinutes={limits.ttlMinutes}')
        ->not->toContain('showResultAd={false}', 'ToolPageShell', 'AdRailLayout', 'AdSlot', 'content-inline', 'PrivacyNotice');
});

it('renders expanded merge guidance with limits and frequently asked questions', function () {
    $source = file_get_contents(resource_path('js/components/tools/pdf/merge-supporting-content.tsx'));

    expect($source)
        ->toContain('How to merge PDFs', 'What the merge does', 'Before you merge', 'Common uses', 'ToolFaq')
        ->toContain("question: 'Can I choose the order of the PDFs?'")
        ->toContain('limits.maxFiles', 'limits.maxFileSizeBytes', 'limits.maxOperationSizeBytes')
        ->toContain('/pdf/unlock', '/pdf/rotate', '/pdf/extract-pages', '/pdf/delete-pages')
        ->toContain('mx-auto max-w-3xl space-y-5')
        ->not->toContain('sm:grid-cols-2', 'lg:grid-cols-2');
});

it('shows the shared merge progress and success panel', function () {
    $page = file_get_contents(resource_path('js/pages/tools/pdf/merge.tsx'));

    expect($page)
        ->toContain('ToolProgressPanel', 'Uploading PDFs', 'Merging and verifying', 'Ready to download')
        ->toContain('Download merged PDF', 'progressOpen', 'setProgressOpen(true)', 'onDownload', 'data-merge-upload')
        ->toContain('FileWorkflowActions', 'Merge more PDFs')
        ->not->toContain('MergeProgressDialog', 'data-merge-result', 'FileResult');
});

it('returns to the upload screen after a successful merge reset and keeps files on error', function () {
    $page = file_get_contents(resource_path('js/pages/tools/pdf/merge.tsx'));

    expect($page)
        ->toContain('const closeProgress', 'if (result)', 'reset();', 'downloadMerged', 'data-merge-upload')
        ->not->toContain('Private temporary storage');
});

it('builds the workbench from the shared layout primitives without ad rails', function () {
    $source = file_get_contents(resource_path('js/components/tools/tool-workbench.tsx'));

    expect($source)
        ->toContain('SiteContainer', 'ToolToolbar', '/brand/benchly-labs-logo.png')
        ->toContain('placement="tool-top"', 'placement="tool-result"', 'showResultAd', 'sticky top-0', 'grid h-12 grid-cols-[1fr_auto_1fr]', 'px-4 sm:px-6')
        ->not->toContain('AdRailLayout', 'tool-left', 'tool-right');
});

it('renders a sticky full-height tool sidebar beside the workspace', function () {
    $workbench = file_get_contents(resource_path('js/components/tools/tool-workbench.tsx'));
    $sidebar = file_get_contents(resource_path('js/components/tools/tool-sidebar.tsx'));

    expect($workbench)
        ->toContain('sidebar?: ReactNode', 'formId?: string', 'onSubmit?: FormEventHandler<HTMLFormElement>')
        ->toContain('lg:grid lg:grid-cols-[300px_minmax(0,1fr)] xl:grid-cols-[320px_minmax(0,1fr)]', '{sidebar}', 'feedbackToolId?: string', '{feedbackToolId && <ToolFeedbackWidget toolId={feedbackToolId}/>}')
        ->toContain('{workspaceHeader}')
        ->and($sidebar)
        ->toContain('lg:sticky', 'lg:top-12', 'lg:h-[calc(100vh-3rem)]', 'lg:border-r', 'lg:overflow-y-auto', 'aria-label={`${title} controls`}')
        ->toContain('ToolSidebarPrimaryButton', 'ToolSidebarSecondaryButton', 'ToolSidebarSection', 'ToolSidebarFileSummary')
        ->not->toContain('rounded-2xl shadow-sm');
});

it('shows the theme switcher in the tool header and hides the site footer on tool editor pages', function () {
    $workbench = file_get_contents(resource_path('js/components/tools/tool-workbench.tsx'));
    $layout = file_get_contents(resource_path('js/layouts/app-layout.tsx'));

    expect($workbench)
        ->toContain("import {ThemeToggle} from '@/components/theme-toggle';", '<ThemeToggle/>')
        ->and($layout)
        ->toContain('showFooter = true', '{showFooter && <Footer/>}');

    foreach (glob(resource_path('js/pages/tools/pdf/*.tsx')) as $page) {
        expect(file_get_contents($page))->toContain('showFooter={false}');
    }
});

it('moves standard pdf tool controls into the sidebar and removes the top toolbar', function () {
    $toolPages = ['compress', 'delete-pages', 'extract-pages', 'from-jpg', 'from-word', 'merge', 'ocr', 'page-numbers', 'protect', 'rotate', 'split', 'to-jpg', 'to-word', 'unlock', 'watermark'];

    foreach ($toolPages as $slug) {
        $source = file_get_contents(resource_path('js/pages/tools/pdf/'.$slug.'.tsx'));

        expect($source)
            ->toContain('ToolSidebar', 'sidebar={sidebar}', 'formId="', 'onSubmit=', 'ToolWorkspaceHeader', 'workspaceHeader={workspaceHeader}', 'New task', 'settingsDisabled=')
            ->not->toContain('sidebar={progressOpen ? undefined : sidebar}', 'formId={progressOpen ? undefined :', 'actions={progressOpen', 'toolbar=', 'ToolToolbar', 'ToolSettingsSection');
    }
});

it('keeps the sidebar and workspace header mounted during processing and results', function () {
    $header = file_get_contents(resource_path('js/components/tools/tool-workspace-header.tsx'));
    $workbench = file_get_contents(resource_path('js/components/tools/tool-workbench.tsx'));
    $panel = file_get_contents(resource_path('js/components/tools/tool-progress-panel.tsx'));

    expect($header)
        ->toContain('LoaderCircleIcon', 'Cancel', 'New task', 'RotateCcw', 'elapsed', 'progress')
        ->toContain('s elapsed', 'sticky top-12')
        ->and($workbench)
        ->toContain('workspaceHeader?: ReactNode', '{workspaceHeader}', '{sidebar}', '<form id={formId} onSubmit={onSubmit}')
        ->and($panel)
        ->toContain('items?: ToolProgressItem[]', 'In progress', 'Download', 'data-tool-progress')
        ->not->toContain('mx-auto w-full', 'max-w-2xl rounded-xl');
});

it('owns the universal temporary storage notice in the workbench', function () {
    $workbench = file_get_contents(resource_path('js/components/tools/tool-workbench.tsx'));
    $notice = file_get_contents(resource_path('js/components/tools/privacy-notice.tsx'));

    expect($workbench)
        ->toContain('PrivacyNotice', 'privacyTtlMinutes', 'privacyNote')
        ->and($notice)
        ->toContain('files are automatically deleted after {ttlMinutes} minutes', 'note');
});

it('renders real page previews lazily from the local PDF files', function () {
    $pages = file_get_contents(resource_path('js/components/tools/pdf/merge-pages-view.tsx'));
    $preview = file_get_contents(resource_path('js/lib/pdf-preview.ts'));
    $thumbnail = file_get_contents(resource_path('js/components/tools/pdf/merge-page-thumbnail.tsx'));
    $cardPreview = file_get_contents(resource_path('js/components/tools/pdf/merge-file-preview.tsx'));
    $provider = file_get_contents(resource_path('js/components/tools/pdf/pdf-preview-provider.tsx'));
    $card = file_get_contents(resource_path('js/components/tools/pdf/merge-file-card.tsx'));

    expect($pages)
        ->toContain('usePdfPreview', 'pageCount', 'MergePageThumbnail')
        ->and($preview)
        ->toContain("import('pdfjs-dist')", 'workerSrc', 'render')
        ->and($thumbnail)
        ->toContain('IntersectionObserver', 'renderPdfPage')
        ->and($cardPreview)
        ->toContain('usePdfPreview', 'renderPdfPage', 'IntersectionObserver')
        ->and($provider)
        ->toContain('openPdfDocument', 'getDocument')
        ->and($card)
        ->toContain('MergeFilePreview')
        ->not->toContain('pageCount', 'numPages');
});
