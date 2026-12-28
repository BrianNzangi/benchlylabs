<?php

$read = fn (string $relative): string => file_get_contents(resource_path('js/pages/tools/pdf/'.$relative.'.tsx'));

it('applies the shared workbench chrome and advertisements to every migrated tool', function () use ($read) {
    $tools = ['compress', 'split', 'rotate', 'delete-pages', 'extract-pages', 'protect', 'unlock', 'ocr', 'to-jpg', 'from-jpg', 'to-word', 'from-word', 'page-numbers', 'watermark'];

    foreach ($tools as $slug) {
        $source = $read($slug);

        expect($source)
            ->toContain('AppLayout showHeader={false}', 'ToolWorkbench')
            ->toContain('ToolProgressPanel', 'FloatingInterstitial', 'placement="tool-interstitial"')
            ->toContain('privacyTtlMinutes={limits.ttlMinutes}')
            ->not->toContain('showResultAd={false}', 'ToolProgressDialog')
            ->not->toContain('ToolPageShell', 'FileToolWorkspace', 'AdRailLayout', 'AdSlot', 'content-inline', 'placement="tool-result"')
            ->not->toContain('tool-left', 'tool-right', 'PrivacyNotice', 'Private temporary storage', 'Files are automatically deleted after');
    }
});

it('keeps password privacy guidance inside the single universal notice', function () use ($read) {
    foreach (['protect', 'unlock'] as $slug) {
        expect($read($slug))
            ->toContain('privacyNote="Passwords are used only for processing and are never stored or logged."')
            ->not->toContain('ToolInlineNotice tone="emerald"')
            ->not->toContain('Your password is never stored or logged');
    }
});

it('wraps every PDF-previewing tool in a PdfPreviewProvider', function () use ($read) {
    $previewing = ['compress', 'split', 'rotate', 'delete-pages', 'extract-pages', 'protect', 'unlock', 'ocr', 'to-jpg', 'to-word', 'from-word', 'page-numbers', 'watermark'];

    foreach ($previewing as $slug) {
        $source = $read($slug);

        expect($source)
            ->toContain("import {PdfPreviewProvider} from '@/components/tools/pdf/pdf-preview-provider';")
            ->toContain('<PdfPreviewProvider>', '</PdfPreviewProvider>', 'ToolSingleFileStage');
    }
});

it('migrates compress to the shared level cards, toolbar popover and dialog retry surface', function () use ($read) {
    $source = $read('compress');

    expect($source)
        ->toContain('Compression level', 'ToolOptionCards', 'ToolSingleFileStage', 'UploadedDocumentTable', 'FileDropZone', 'actionLabel="Add files"')
        ->toContain('compression_level', 'noReduction', 'retryLevel', 'compression_retry')
        ->toContain('Compressing and verifying', 'Try {capitalize(result.retryLevel)}')
        ->toContain("tone: result.success ? 'success' : 'warning'", 'successActions')
        ->not->toContain('if (value.noReduction) setProgressOpen(false)')
        ->toContain('/pdf/compress/inspect', '/pdf/compress/process');
});

it('migrates split with a merge-style cut editor, toolbar and named multi-file results', function () use ($read) {
    $source = $read('split');
    $toolbar = file_get_contents(resource_path('js/components/tools/pdf/split-toolbar.tsx'));
    $editor = file_get_contents(resource_path('js/components/tools/pdf/split-page-editor.tsx'));
    $card = file_get_contents(resource_path('js/components/tools/pdf/split-page-card.tsx'));
    $tabs = file_get_contents(resource_path('js/components/tools/pdf/split-mode-tabs.tsx'));

    expect($source)
        ->toContain('SplitToolbar', 'SplitPageEditor', 'SplitModeTabs', 'Output file name', 'split-output-name', 'output_name')
        ->toContain('How should this PDF be split?', 'keepEditing', 'preserveOnInspect')
        ->not->toContain('Choose one page selection method.')
        ->toContain('toggleCut', 'splitEveryPage', 'removeEveryCut', 'deleteSelected', 'clearSelection', 'toggleSelect')
        ->toContain('undoStack', 'redoStack', 'zoomLevel', 'cardWidth', 'initialRange')
        ->toContain('downloadAllUrl', 'Download all', 'maxOutputs', 'files: result.files.map')
        ->toContain('data-split-editor', 'ToolSingleFileStage', 'parsePageRange')
        ->not->toContain('FileMultiResult', 'UploadedDocumentTable', 'ToolOptionCards', 'FileWorkflowActions', 'Split another PDF', 'Change action')
        ->toContain('/pdf/split/inspect', '/pdf/split/process')
        ->and($toolbar)
        ->toContain('role="toolbar"', 'aria-label="Split tools"', 'Delete selected pages', 'Deselect all pages', 'Put every page on its own file', 'Remove every cut', 'Undo', 'Redo', 'Zoom out', 'Zoom in', 'selected')
        ->and($editor)
        ->toContain('SplitPageCard', 'Add cut between page', 'Remove cut between page', 'border-dashed', 'onToggleCut', 'Split parts')
        ->and($card)
        ->toContain('Part {partNumber}', 'Select', 'Deselect', 'Delete page ${pageNumber}', 'Page {pageNumber}', 'PdfDocumentPreview', 'onSelect', 'onRemove')
        ->and($tabs)
        ->toContain('role="tablist"', 'role="tab"', 'role="tabpanel"', 'aria-selected', 'aria-controls', 'Extract pages', 'Split by ranges', 'Every page', 'Pages to extract', 'From', 'To', 'Add range', 'Remove range', 'This will create', 'output ', 'selected.')
        ->toContain('FileOutput', 'Scissors', 'Files', 'Check', 'Range {index + 1}', 'grid grid-cols-3 gap-2');
});

it('migrates rotate to merge-style page cards, floating toolbar and per-page rotation', function () use ($read) {
    $source = $read('rotate');
    $toolbar = file_get_contents(resource_path('js/components/tools/pdf/rotate-toolbar.tsx'));
    $pages = file_get_contents(resource_path('js/components/tools/pdf/rotate-pages-view.tsx'));

    expect($source)
        ->toContain('90° left', '90° right', '180°', 'ToolSidebar', 'ToolSidebarSection')
        ->toContain('RotateToolbar', 'RotatePagesView', 'Output file name', 'rotate-output-name', 'output_name')
        ->toContain('rotateTarget', 'undoStack', 'redoStack', 'zoomLevel', 'keepEditing', 'tool_started', 'tool_failed')
        ->toContain('/pdf/rotate/inspect', '/pdf/rotate/process')
        ->not->toContain('ToolSegmentedControl', 'toolbar=', 'ToolOptionCards', 'parsePageRange')
        ->and($toolbar)
        ->toContain('role="toolbar"', 'aria-label="Rotate tools"', 'Rotate left 90°', 'Rotate right 90°', 'Rotate 180°', 'Select all pages', 'Deselect all pages', 'Undo', 'Redo', 'Zoom out', 'Zoom in')
        ->and($pages)
        ->toContain('RotatePageCard', 'PDF pages', 'renderPdfPage', 'rotation', 'Select', 'Deselect');
});

it('migrates delete and extract pages with live selection summaries', function () use ($read) {
    $delete = $read('delete-pages');
    $extract = $read('extract-pages');

    expect($delete)
        ->toContain('Pages to delete', '2,4-6', 'overlay', 'will be deleted, leaving')
        ->toContain('You must keep at least one page in the PDF.')
        ->and($extract)
        ->toContain('Pages to extract', '1,3-5', 'overlay', 'will be extracted into a new PDF')
        ->toContain('Enter at least one valid page to extract.');
});

it('migrates protection tools with reveal toggles, autocomplete and private password notes', function () use ($read) {
    $protect = $read('protect');
    $unlock = $read('unlock');

    expect($protect)
        ->toContain('autoComplete="new-password"', 'Show password', 'Hide password', 'AES-256')
        ->toContain('The passwords do not match.', 'Use at least 8 characters.')
        ->toContain('never stored or logged')
        ->toContain('emptyTitle="Add a PDF to start"', 'emptyDescription="Protect PDF works on PDF files.', 'Add PDF', 'Replace')
        ->toContain('keepEditing', 'tool_started', 'tool_failed', 'upload.processing || process.processing')
        ->and($unlock)
        ->toContain('autoComplete="current-password"', 'Show password', 'Hide password')
        ->toContain('never stored or logged')
        ->toContain('emptyTitle="Add a PDF to start"', 'emptyDescription="Unlock PDF works on password-protected PDF files.', 'Add PDF', 'Replace')
        ->toContain('keepEditing', 'tool_started', 'tool_failed', 'Please choose a PDF file.');
});

it('migrates OCR and PDF to Word with status notices and language sync', function () use ($read) {
    $ocr = $read('ocr');
    $word = $read('to-word');

    expect($ocr)
        ->toContain('statusCopy', 'image_only', 'mixed', 'searchable')
        ->toContain('ToolSelectField', 'languages.length > 1', 'will receive a text layer')
        ->toContain('emptyTitle="Add a PDF to start"', 'emptyDescription="OCR PDF works on scanned or image PDFs.', 'Add PDF', 'Replace')
        ->toContain('noticeDismissed', 'Dismiss OCR scan notice', 'setNoticeDismissed(true)')
        ->toContain('ToolOptionCards', 'Pages to OCR', 'Selected pages', 'selected_pages', 'pagesNeedingOcrList')
        ->toContain('Page cleanup', 'Deskew pages', 'Auto-rotate pages', 'deskew', 'rotate_pages')
        ->toContain('keepEditing', 'preserveOnInspect', 'preserveLanguage', 'tool_started', 'tool_failed')
        ->and($word)
        ->toContain('descriptions[inspection.documentType]', 'ocrRequired', 'ToolSelectField')
        ->toContain('ToWordFileTable', 'noticeDismissed', 'Dismiss document scan notice', 'setNoticeDismissed(true)')
        ->toContain('FileDropZone', 'actionLabel="Add files"', 'multiple', 'removeFile')
        ->toContain('Output format', 'Word (.docx)', 'Word (.doc)', 'Choose between modern .docx or legacy .doc format.', 'output_format')
        ->toContain('Output file name', 'word-output-name', 'output_name', 'Name the Word file that downloads.')
        ->toContain('maxFiles', 'maxTotalPages', 'maxOcrPages', 'Takes PDF · up to ${limits.maxFiles} files', 'limitNotes', 'notesExtra', 'View conversion limits', 'Conversion limits', 'Max {limits.maxPages} per file', 'Max {limits.maxOcrPages} pages', 'Max {sizeMb(limits.maxFileSizeBytes)} per file', 'Auto-deleted in ${limits.ttlMinutes}m', 'Up to ${limits.maxFiles} files (${sizeMb(limits.maxOperationSizeBytes)} total)')
        ->toContain('keepEditing', 'preserveOnInspect', 'preserveLanguage', 'preserveFormat', 'tool_started', 'tool_failed')
        ->toContain('Converting to Word', 'Converting and verifying')
        ->not->toContain('FileWorkflowActions', 'Convert another PDF', 'Change action', 'Document scan', 'Review the OCR requirement and choose a language.');
});

it('migrates PDF to JPG with sidebar page scope, quality controls and limit states', function () use ($read) {
    $source = $read('to-jpg');

    expect($source)
        ->toContain('ToolSidebar', 'ToolSidebarSection', 'Quality', 'Standard', 'High')
        ->toContain('maxRenderPages', 'overLimit', 'ToolSummaryLine')
        ->toContain('will be created', 'pdfToJpgInspection', 'pdfToJpgResult')
        ->toContain('emptyTitle="Add a PDF to start"', 'emptyDescription="PDF to JPG works on PDF files.', 'Add PDF', 'Replace')
        ->toContain('keepEditing', 'preserveOnInspect', 'preserveOptions', 'tool_started', 'tool_failed')
        ->not->toContain('ToolSegmentedControl', 'toolbar=');
});

it('renders uploaded single-file PDF tools as an actionable file table', function () use ($read) {
    $table = file_get_contents(resource_path('js/components/tools/pdf/uploaded-pdf-table.tsx'));

    foreach (['protect', 'unlock', 'to-jpg', 'ocr'] as $slug) {
        expect($read($slug))
            ->toContain("import {UploadedPdfTable} from '@/components/tools/pdf/uploaded-pdf-table';")
            ->toContain('<UploadedPdfTable')
            ->toContain('onReplace={openPicker}', 'onRemove={reset}', 'status={', 'footerNote=');
    }

    expect($table)
        ->toContain('aria-label="Uploaded file"', '>Name<', '>Pages<', '>Size<', '>Status<', '1 file')
        ->toContain('Preview ${filename}', 'File actions for ${filename}', 'File actions', 'Open with', 'More apps', 'Remove ${filename}')
        ->toContain('MoreHorizontal', 'Trash2', 'ToolFilePreview', 'PdfDocumentPreview', 'footerNote', 'onReplace', 'onRemove')
        ->and($read('unlock'))->toContain("label: 'Password protected'")
        ->and($read('ocr'))->toContain("label: 'Mixed · OCR'", "label: 'Scanned · OCR'", "label: 'Searchable text'");
});

it('provides an output file name control on every PDF tool page', function () use ($read) {
    $tools = ['compress', 'create', 'delete-pages', 'extract-pages', 'from-jpg', 'from-word', 'merge', 'ocr', 'page-numbers', 'protect', 'rotate', 'split', 'to-jpg', 'to-word', 'unlock', 'watermark'];

    foreach ($tools as $slug) {
        $source = $read($slug);
        expect($source)->toContain('Output file name');

        if ($slug !== 'create') {
            expect($source)->toContain('output_name');
        }
    }
});

it('migrates JPG to PDF with sidebar sorting, previews and object URL cleanup', function () use ($read) {
    $source = $read('from-jpg');
    $grid = file_get_contents(resource_path('js/components/tools/pdf/jpg-image-grid.tsx'));

    expect($source)
        ->toContain('Add JPG images', 'Add images', 'New task', 'ToolSidebarSection title="File order"', 'SelectTrigger aria-label="Sort images"')
        ->toContain('JpgImageGrid', 'URL.createObjectURL', 'URL.revokeObjectURL')
        ->toContain('ToolSelectField', 'page_size', 'orientation', 'images → ')
        ->not->toContain('From your device', 'toolbar=')
        ->and($grid)
        ->toContain('draggable', 'onDrop', 'Move ', 'Add more images');
});

it('migrates Word to PDF with DOCX fallback, package checks and shared upload workflow', function () use ($read) {
    $source = $read('from-word');

    expect($source)
        ->toContain('.docx', 'claimFileHandoff', 'FromWordFileTable', 'FileDropZone')
        ->toContain('Inspecting package', 'Converting with LibreOffice', 'actionLabel="Add files"', 'multiple', 'removeFile')
        ->toContain('passed security inspection', 'Dismiss package inspection notice')
        ->toContain('ToolSingleFileStage', 'DOCX only', 'Auto-deleted in', 'View conversion limits', 'Conversion limits')
        ->toContain('Output file name', 'from-word-output-name', 'output_name', 'keepEditing', 'tool_started', 'tool_failed')
        ->toContain('Takes DOCX · up to ${limits.maxFiles} files', 'maxFiles', 'maxOperationSizeBytes')
        ->not->toContain('FileWorkflowActions', 'Convert another DOCX', 'Change action', 'Package summary');
});

it('uses shadcn select primitives for every tool dropdown', function () {
    $sources = collect(glob(resource_path('js/pages/tools/pdf/*.tsx')))
        ->merge(glob(resource_path('js/components/tools/pdf/*.tsx')))
        ->map(fn (string $path): string => file_get_contents($path))
        ->implode("\n");

    expect($sources)
        ->not->toContain('NativeSelect')
        ->toContain('ToolSelectField', 'SelectField');
});

it('migrates page numbers and watermark with live previews and full control sets', function () use ($read) {
    $numbers = $read('page-numbers');
    $watermark = $read('watermark');
    $watermarkToolbar = file_get_contents(resource_path('js/components/tools/pdf/watermark-toolbar.tsx'));
    $watermarkPages = file_get_contents(resource_path('js/components/tools/pdf/watermark-pages-view.tsx'));

    expect($numbers)
        ->toContain('ToolSidebar', 'ToolSidebarSection', 'Position', 'ToolSelectField')
        ->toContain('PageNumbersToolbar', 'PageNumbersPagesView', 'Output file name', 'page-numbers-output-name', 'output_name')
        ->toContain('top-left', 'bottom-right', 'number-of-total')
        ->toContain('starting_number', 'font_size', 'labels', 'position.area', 'Undo', 'Redo', 'keepEditing', 'tool_started', 'tool_failed')
        ->toContain('selectionHintDismissed', 'Dismiss page selection hint', 'Select pages in the workspace to number only those pages, or leave none selected to number all pages.')
        ->not->toContain('ToolSegmentedControl', 'toolbar=', 'ToolFilePreview', 'previewText')
        ->and($watermark)
        ->toContain('ToolSidebar', 'ToolSelectField', 'ToolSidebarSection', 'WatermarkToolbar', 'WatermarkPagesView')
        ->toContain('Output file name', 'watermark-output-name', 'output_name', 'Watermark text', 'Pages', 'Position', 'Style', 'will receive the watermark')
        ->toContain('opacity', 'rotation', 'font_size', 'maxTextLength', 'printable English letters')
        ->toContain('selectionHintDismissed', 'Dismiss watermark selection hint', 'Click pages in the workspace to watermark only those pages, or leave none selected to watermark all pages.')
        ->toContain('keepEditing', 'tool_started', 'tool_failed')
        ->not->toContain('Approximate preview', 'ToolSettingsSection', 'toolbar=', 'ToolFilePreview', 'grid-cols-2')
        ->and($watermarkToolbar)
        ->toContain('role="toolbar"', 'aria-label="Watermark tools"', 'Select all pages', 'Deselect all pages', 'Undo', 'Redo', 'Zoom out', 'Zoom in')
        ->and($watermarkPages)
        ->toContain('WatermarkedPageCard', 'PDF pages', 'renderPdfPage', 'Skipped', 'Select', 'Deselect');
});

it('uploads single-file tools as soon as a file is chosen', function () use ($read) {
    $singleFile = ['compress', 'delete-pages', 'extract-pages', 'ocr', 'page-numbers', 'protect', 'rotate', 'split', 'to-jpg', 'unlock', 'watermark'];

    foreach ($singleFile as $slug) {
        expect($read($slug))
            ->toContain('upload.transform', 'inspect(file)', 'scrollToToolbar')
            ->not->toContain('disabled={!upload.data.file || upload.processing}');
    }
});
