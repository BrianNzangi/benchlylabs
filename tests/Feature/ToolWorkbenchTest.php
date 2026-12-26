<?php

it('renders the merge workbench with the reference toolbar and floating ad', function () {
    $source = file_get_contents(resource_path('js/pages/tools/pdf/merge.tsx'));

    expect($source)
        ->toContain('ToolWorkbench', 'MergeFileGrid', 'MergePagesView', 'MergeToolbar', 'PdfPreviewProvider')
        ->toContain('Add files', 'Rotate', 'Output file name', 'output_name', 'duplicateSelected', 'deleteSelected', 'toggleSelection', 'zoomLevel', 'cardWidth', 'undoStack', 'redoStack', 'const undo =', 'const redo =')
        ->toContain('FloatingInterstitial', 'tool-interstitial', 'showHeader={false}', 'privacyTtlMinutes={limits.ttlMinutes}')
        ->not->toContain('showResultAd={false}', 'ToolPageShell', 'AdRailLayout', 'AdSlot', 'content-inline', 'PrivacyNotice', 'ToolSegmentedControl', 'Press and move your files');

    $toolbar = file_get_contents(resource_path('js/components/tools/pdf/merge-toolbar.tsx'));

    expect($toolbar)
        ->toContain('role="toolbar"', 'aria-label="Merge tools"', 'Duplicate selected files', 'Delete selected files', 'Deselect all files', 'Files view', 'Pages view', 'File order', 'Undo', 'Redo', 'Zoom out', 'Zoom in', 'selected')
        ->toContain('strokeWidth={2}', 'Undo2', 'Redo2', 'canUndo', 'canRedo')
        ->not->toContain('strokeWidth={1');
});

it('omits supporting guidance below the merge workspace', function () {
    $source = file_get_contents(resource_path('js/pages/tools/pdf/merge.tsx'));

    expect($source)
        ->toContain('ToolWorkbench', 'relatedTools')
        ->not->toContain('MergeSupportingContent', 'How to merge PDFs', 'supporting=')
        ->and(file_exists(resource_path('js/components/tools/pdf/merge-supporting-content.tsx')))->toBeFalse();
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
        ->toContain('SiteContainer', 'ToolToolbar', '/brand/benchly-labs-logo-tools.png', 'bg-brand-secondary')
        ->toContain('placement="tool-top"', 'sticky top-0', 'grid h-12 grid-cols-[1fr_auto_1fr]', 'px-4 sm:px-6')
        ->not->toContain('placement="tool-result"', 'showResultAd', 'AdRailLayout', 'tool-left', 'tool-right');
});

it('renders a sticky full-height tool sidebar beside the workspace', function () {
    $workbench = file_get_contents(resource_path('js/components/tools/tool-workbench.tsx'));
    $sidebar = file_get_contents(resource_path('js/components/tools/tool-sidebar.tsx'));

    expect($workbench)
        ->toContain('sidebar?: ReactNode', 'formId?: string', 'onSubmit?: FormEventHandler<HTMLFormElement>')
        ->toContain("cn('lg:grid'", 'lg:grid-cols-[300px_minmax(0,1fr)] xl:grid-cols-[320px_minmax(0,1fr)]', 'lg:grid-cols-[80px_300px_minmax(0,1fr)] xl:grid-cols-[80px_320px_minmax(0,1fr)]', '{sidebar}', 'feedbackToolId?: string', '{feedbackToolId && <ToolFeedbackWidget toolId={feedbackToolId}/>}')
        ->not->toContain('hideSidebar')
        ->toContain('{workspaceHeader}')
        ->and($sidebar)
        ->toContain('lg:sticky', 'lg:top-12', 'lg:h-[calc(100vh-3rem)]', 'lg:border-r', 'lg:overflow-y-auto', 'aria-label={`${title} controls`}', 'bg-white')
        ->toContain('ToolSidebarPrimaryButton', 'ToolSidebarSecondaryButton', 'ToolSidebarSection', 'ToolSidebarFileSummary')
        ->not->toContain('rounded-2xl shadow-sm');
});

it('renders persistent sidebar apps below a permanent apps link', function () {
    $workbench = file_get_contents(resource_path('js/components/tools/tool-workbench.tsx'));
    $rail = file_get_contents(resource_path('js/components/tools/tool-apps-rail.tsx'));
    $hook = file_get_contents(resource_path('js/hooks/use-tool-apps.ts'));
    $resultSidebar = file_get_contents(resource_path('js/components/tools/tool-result-sidebar.tsx'));

    expect($workbench)
        ->toContain("import {ToolAppsRail} from '@/components/tools/tool-apps-rail';", 'app?: CurrentToolApp', 'const showAppsRail = Boolean(sidebar && app)', '{showAppsRail && <ToolAppsRail currentApp={app}/>}')
        ->and($rail)
        ->toContain('aria-label="Apps"', 'href="/pdf"', '>Apps<', 'useToolApps(currentApp)', 'bg-(--background)', 'ToolIcon', 'aria-current', "app.pinned ? 'Unpin app' : 'Pin app'", 'Remove app', 'PinOff')
        ->and($hook)
        ->toContain("TOOL_APPS_STORAGE_KEY = 'benchly.tool-apps.v1'", 'window.localStorage.setItem', 'loadApps', 'registerApp', 'togglePin', 'removeApp', 'pinned: false', 'Number(second.pinned) - Number(first.pinned)')
        ->and($resultSidebar)
        ->toContain('bg-white');
});

it('shows the theme switcher in the tool header and hides the site footer on tool editor pages', function () {
    $workbench = file_get_contents(resource_path('js/components/tools/tool-workbench.tsx'));
    $layout = file_get_contents(resource_path('js/layouts/app-layout.tsx'));

    expect($workbench)
        ->toContain("import {ThemeToggle} from '@/components/theme-toggle';", '<ThemeToggle')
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
            ->toContain('ToolSidebar', 'ToolResultSidebar', 'app={tool}', 'sidebar={sidebar}', 'formId="', 'onSubmit=', 'ToolWorkspaceHeader', 'workspaceHeader={result ? undefined : workspaceHeader}', 'New task', 'settingsDisabled=')
            ->not->toContain('sidebar={progressOpen ? undefined : sidebar}', 'formId={progressOpen ? undefined :', 'actions={progressOpen', 'toolbar=', 'ToolToolbar', 'ToolSettingsSection');
    }
});

it('renders all shared icons with a 2px stroke by default', function () {
    $icons = file_get_contents(resource_path('js/components/icons.tsx'));

    expect($icons)
        ->toContain('strokeWidth = 2')
        ->not->toContain('strokeWidth = 1.5', 'strokeWidth = 1,');
});

it('persists uploaded tool files and state in IndexedDB across refreshes', function () {
    $persistence = file_get_contents(resource_path('js/lib/tool-persistence.ts'));
    $multiFile = ['from-jpg', 'merge'];
    $singleFile = ['compress', 'delete-pages', 'extract-pages', 'from-word', 'ocr', 'page-numbers', 'protect', 'rotate', 'split', 'to-jpg', 'to-word', 'unlock', 'watermark'];

    expect($persistence)
        ->toContain("const databaseName = 'benchly-tools'", 'indexedDB.open', 'useToolPersistence', 'useSingleFileToolPersistence', 'expiresAt', 'ttlMinutes', 'removeRecord');

    foreach ($multiFile as $slug) {
        expect(file_get_contents(resource_path('js/pages/tools/pdf/'.$slug.'.tsx')))
            ->toContain('useToolPersistence', "storageKey: 'tool:".$slug."'");
    }

    foreach ($singleFile as $slug) {
        expect(file_get_contents(resource_path('js/pages/tools/pdf/'.$slug.'.tsx')))
            ->toContain('useSingleFileToolPersistence', "storageKey: 'tool:".$slug."'");
    }

    expect(file_get_contents(resource_path('js/pages/tools/pdf/protect.tsx')))->toContain("password: ''", "password_confirmation: ''")
        ->and(file_get_contents(resource_path('js/pages/tools/pdf/unlock.tsx')))->toContain("password: ''");
});

it('omits related tools and supporting content and places the top ad after the workspace header', function () {
    $workbench = file_get_contents(resource_path('js/components/tools/tool-workbench.tsx'));

    expect($workbench)
        ->not->toContain('related?: ReactNode', '{related &&', 'supporting?: ReactNode', '{supporting &&', 'placement="tool-result"', 'sticky bottom-0')
        ->toContain('{workspaceHeader}', '<AdSlot placement="tool-top" config={ads}/>', 'min-h-[calc(100vh-3rem)]');

    foreach (glob(resource_path('js/pages/tools/pdf/*.tsx')) as $page) {
        expect(file_get_contents($page))
            ->not->toContain('Related tools', 'relatedTools.length', 'supporting=', 'ToolSupportingShell');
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
    $documentPreview = file_get_contents(resource_path('js/components/tools/pdf/pdf-document-preview.tsx'));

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
        ->toContain('MergeFilePreview', 'PdfDocumentPreview', 'Preview ${file.name}', 'ZoomIn')
        ->not->toContain('pageCount', 'numPages')
        ->and($documentPreview)
        ->toContain('createPortal', 'aria-modal', 'Previous page', 'Next page', 'Zoom out', 'Zoom in', 'Fullscreen', 'Close preview', 'renderPdfPage');
});
