<?php

use Inertia\Testing\AssertableInertia as Assert;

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
        ->not->toContain('MergeProgressDialog', 'data-merge-result', 'FileResult', 'FileWorkflowActions', 'Merge more PDFs', 'Change action');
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
        ->toContain("cn('lg:grid'", 'lg:grid-cols-[300px_minmax(0,1fr)] xl:grid-cols-[320px_minmax(0,1fr)]', 'lg:grid-cols-[80px_300px_minmax(0,1fr)] xl:grid-cols-[80px_320px_minmax(0,1fr)]', 'showAppsRail ? <ToolAppsSidebar', ': toolSidebarOpen && <>', 'toolSidebarOpen', 'Close tool sidebar', 'fixed bottom-0 left-0 top-12 z-50', 'lg:[&>aside]:h-[calc(100vh-3rem)]', 'feedbackToolId?: string', '{feedbackToolId && <ToolFeedbackWidget toolId={feedbackToolId}/>}')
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
    $sidebar = file_get_contents(resource_path('js/components/tools/tool-apps-sidebar.tsx'));
    $hook = file_get_contents(resource_path('js/hooks/use-tool-apps.ts'));
    $resultSidebar = file_get_contents(resource_path('js/components/tools/tool-result-sidebar.tsx'));

    expect($workbench)
        ->toContain("import {ToolAppsRail} from '@/components/tools/tool-apps-rail';", "import {ToolAppsSidebar} from '@/components/tools/tool-apps-sidebar';", "import {ToolAppsWorkspace} from '@/components/tools/tool-apps-workspace';", 'app?: CurrentToolApp', 'const showAppsRail = Boolean(sidebar && app)', 'useToolApps(showAppsRail ? app : null, appGroups.flatMap(group => group.tools))', 'usePage<{appGroups?: ToolGroup[]}>()', 'usePage<{fileActionManifest?: FileActionManifest}>()', 'manifest={fileActionManifest}', 'const [appsOpen, setAppsOpen] = useState(false)', 'appsQuery', 'activeAppGroup', 'toolPageUrl', "window.location.pathname !== '/workspace'", "window.history.replaceState(window.history.state, '', '/workspace')", 'window.history.replaceState(window.history.state, \'\', toolPageUrl.current)', 'lg:grid-cols-[80px_300px_minmax(0,1fr)] xl:grid-cols-[80px_320px_minmax(0,1fr)]')
        ->toContain('<ToolAppsRail currentApp={app} apps={apps} appsOpen={appsOpen}', '<ToolAppsSidebar', '<ToolAppsWorkspace', 'onQueryChange={setAppsQuery}', 'onSelectGroup={setActiveAppGroup}', 'appsOpen && showAppsRail && \'hidden\'')
        ->toContain('appsSidebarOpen', 'SidebarLeft', 'toggleAppsSidebar', 'togglePrimarySidebar', "matchMedia('(max-width: 1023px)')", "aria-controls={appsOpen && showAppsRail ? 'tool-apps-sidebar' : 'tool-sidebar'}", 'className={cn(!appsSidebarOpen && \'max-lg:hidden\')}', 'onRequestClose={() => setAppsSidebarOpen(false)}')
        ->and($rail)
        ->toContain('aria-label="Apps"', 'onClick={onToggleApps}', 'aria-haspopup="dialog"', 'aria-expanded={appsOpen}', '>Apps<', 'DashboardSquare02Icon', 'HugeiconsIcon icon={DashboardSquare02Icon}', 'bg-(--background)', 'ToolIcon', 'aria-current', "app.pinned ? 'Unpin app' : 'Pin app'", 'Remove app', 'PinOff', 'lg:ml-1.5', 'lg:w-[calc(100%-0.375rem)]', 'lg:rounded-l-2xl lg:rounded-r-none', 'lg:border-y lg:border-l lg:border-r-0', "appsOpen ? 'relative z-10 border border-slate-200 bg-white shadow-sm lg:border-y lg:border-l lg:border-r-0 lg:shadow-none' : 'hover:bg-brand-soft/70'", "!appsOpen && 'group-hover:bg-brand-primary'", "active ? 'relative z-10 border border-slate-200 bg-white shadow-sm lg:border-y lg:border-l lg:border-r-0 lg:shadow-none' : 'hover:bg-brand-soft/70'", 'active={!appsOpen && currentApp?.id === app.id}', 'current={currentApp?.id === app.id}', 'workspaceOpen={appsOpen}', 'onCloseWorkspace={onCloseApps}', 'onTogglePin={onTogglePin}', 'onRemove={onRemove}')
        ->not->toContain('createPortal', 'ToolAppsWorkspace', 'mobileOverlayTop')
        ->and($sidebar)
        ->toContain('id="tool-apps-sidebar"', 'aria-label="Your apps"', 'data-tool-apps-sidebar', 'Your apps', 'Search apps', 'Pinned & recent', 'All Benchly Labs Apps By Task', 'Browse by category', 'expandedCategory', 'category-${category.id}-tools', 'aria-expanded={active}', 'task-group-${group.id}-tools', 'Open ${tool.name}', 'onTogglePin', 'onRemove', 'onSelectGroup', 'lg:sticky', 'lg:top-12', 'lg:h-[calc(100vh-3rem)]', 'bg-white', 'PinOff', 'MoreHorizontal', 'ChevronDown', 'appGroupAccents', 'appGroupIcons', 'grid grid-cols-3 gap-x-2 gap-y-3', 'flex w-full flex-col items-center gap-2', 'text-center text-xs', 'min-h-0 w-full min-w-0 flex-1 space-y-6 overflow-y-auto overscroll-contain', 'scrollbar-none', "onKeyDown={event => { if (event.key === 'Enter') { event.preventDefault(); } }}", 'drawer', 'onRequestClose', 'Close apps sidebar')
        ->not->toContain('rounded-2xl shadow-sm', 'Current tool', 'Your current workspace', 'Back to tool', 'ArrowLeft', 'BookOpen', '>All apps<')
        ->and($hook)
        ->toContain("TOOL_APPS_STORAGE_KEY = 'benchly.tool-apps.v2'", 'window.localStorage.setItem', 'loadApps', 'registerApp', 'togglePin', 'removeApp', 'pinned: false', 'Number(second.pinned) - Number(first.pinned)', 'if (!currentApp)', 'appsRef.current = stored', 'setApps(stored)', 'iconUrl', 'iconBackground')
        ->and($resultSidebar)
        ->toContain('bg-white');
});

it('renders the apps workspace inside the main panel with shared search and categories', function () {
    $workspace = file_get_contents(resource_path('js/components/tools/tool-apps-workspace.tsx'));

    expect($workspace)
        ->toContain('aria-labelledby="tool-apps-workspace-title"', 'data-tool-apps-workspace', 'min-h-[calc(100vh-3rem)]', 'What do you want to work on?', 'Search apps and tools', 'value={query}', 'onQueryChange', 'onSelectGroup', 'onClose', 'Upload a file', 'onClick={openFilePicker}', 'accept=".pdf,.jpg,.jpeg,.docx"', 'manifest: FileActionManifest', 'detectSupportedFile', 'setFileHandoff', 'What should happen to this file?', 'Nothing is uploaded until you pick one.', 'Use another file', 'Back to all apps', 'Show all ${fileActions.length} apps for this file', 'router.visit(action.route)', 'openPdfDocument', 'ToolFilePreview', 'Most used on Benchly Labs', 'mostUsedToolIds', 'sm:grid-cols-2 lg:grid-cols-3', 'hover:border-brand-secondary hover:bg-brand-soft/60', 'ToolIconTile', 'artworkUrl', 'group-hover:translate-x-0.5 group-hover:text-brand-ink', 'Every app in one place', 'aria-label={`Open ${tool.name}`}', 'AdSlot', 'placement="category-inline"', 'placement="homepage-inline"', 'config={ads}', 'onClick={() => onSelectGroup(null)}', 'Reset', 'groups.flatMap', 'shortDescription', 'Escape', 'tool.route', 'ToolIcon', 'bg-linear-to-b from-brand-soft via-(--background) to-(--background)', 'max-w-290', 'max-w-280', 'scrollbar-none', 'h-21.5 w-27.5', 'w-27.5', 'overflow-hidden rounded-xl', 'transition-transform duration-200 group-hover:scale-105', 'border-b py-1 last:border-b-0 md:nth-last-[-n+2]:border-b-0', 'group flex items-center gap-3 rounded-xl px-3 py-2', 'absolute bottom-2 left-2', 'object-cover')
        ->not->toContain('Find the right app for the task', 'of {totalTools}', 'aria-live="polite"', 'rounded-xl shadow-sm', 'hover:-translate-y-0.5 hover:border-brand-secondary/50 hover:shadow-md', 'group-hover:scale-110', '>\n                                View\n                            </Link>')
        ->not->toContain('role="dialog"', 'aria-modal="true"', 'fixed inset-x-0', 'createPortal', 'onExit', 'Exit apps workspace', 'Apps workspace sections', '>Home<', '>Categories<', 'Browse by category', 'text-xs font-bold uppercase tracking-[0.16em] text-brand-secondary', 'upload-file.svg', 'Templates', 'Assets', 'Resize PDF', 'Redact PDF');

    expect(strpos($workspace, '<AdSlot placement="category-inline"'))
        ->toBeLessThan(strpos($workspace, 'id="tool-apps-workspace-most-used"'))
        ->and(strpos($workspace, 'id="tool-apps-workspace-all"'))
        ->toBeLessThan(strpos($workspace, '<AdSlot placement="homepage-inline"'));
});

it('shares the unified app directory with tool workbenches', function () {
    $this->get('/workspace/compress')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->has('appGroups', 6)
        ->has('appGroups.0.tools', 4)
        ->where('appGroups.5.id', 'documents')
        ->where('appGroups.5.name', 'Create documents')
        ->has('appGroups.5.tools', 3)
        ->has('appCategories', 2)
        ->where('appCategories.0.id', 'pdf')
        ->where('appCategories.1.id', 'documents'));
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
    $multiFile = ['from-jpg', 'merge', 'to-word', 'from-word'];
    $singleFile = ['compress', 'delete-pages', 'extract-pages', 'ocr', 'page-numbers', 'protect', 'rotate', 'split', 'to-jpg', 'unlock', 'watermark'];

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
        ->toContain('{workspaceHeader}', '<div className="-mt-4 empty:hidden"><AdSlot placement="tool-top" config={ads}/>', 'min-h-[calc(100vh-3rem)]');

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
        ->toContain('workspaceHeader?: ReactNode', '{workspaceHeader}', ': toolSidebarOpen && <>', '<form id={formId} onSubmit={onSubmit}')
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
