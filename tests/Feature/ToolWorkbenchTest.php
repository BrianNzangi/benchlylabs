<?php

it('renders the merge workbench with the reference toolbar and floating ad', function () {
    $source = file_get_contents(resource_path('js/pages/tools/pdf/merge.tsx'));

    expect($source)
        ->toContain('ToolWorkbench', 'MergeFileGrid', 'MergePagesView', 'ToolSegmentedControl', 'PdfPreviewProvider')
        ->toContain('Add files', 'Sort', 'Rotate', 'Pages', 'Files')
        ->toContain('FloatingInterstitial', 'tool-interstitial', 'showResultAd={false}', 'showHeader={false}', 'privacyTtlMinutes={limits.ttlMinutes}')
        ->not->toContain('ToolPageShell', 'AdRailLayout', 'AdSlot', 'content-inline', 'PrivacyNotice');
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

it('shows the shared merge progress and success dialog', function () {
    $page = file_get_contents(resource_path('js/pages/tools/pdf/merge.tsx'));

    expect($page)
        ->toContain('ToolProgressDialog', 'Uploading PDFs', 'Merging and verifying', 'Ready to download')
        ->toContain('Download merged PDF', 'progressOpen', 'setProgressOpen(true)', 'onDownload', 'data-merge-upload')
        ->toContain('FileWorkflowActions', 'Merge more PDFs')
        ->not->toContain('MergeProgressDialog', 'data-merge-result', 'FileResult');
});

it('returns to the upload screen after a successful merge modal close and keeps files on error', function () {
    $page = file_get_contents(resource_path('js/pages/tools/pdf/merge.tsx'));

    expect($page)
        ->toContain('const closeProgress', 'if (result)', 'reset();', 'downloadMerged', 'data-merge-upload')
        ->not->toContain('Private temporary storage');
});

it('builds the workbench from the shared layout primitives without ad rails', function () {
    $source = file_get_contents(resource_path('js/components/tools/tool-workbench.tsx'));

    expect($source)
        ->toContain('SiteContainer', 'ToolToolbar', '/brand/benchly-labs-logo.png')
        ->toContain('placement="tool-top"', 'placement="tool-result"', 'showResultAd', 'sticky top-0')
        ->not->toContain('AdRailLayout', 'tool-left', 'tool-right');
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
