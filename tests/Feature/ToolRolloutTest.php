<?php

$read = fn (string $relative): string => file_get_contents(resource_path('js/pages/tools/pdf/'.$relative.'.tsx'));

it('applies the shared workbench chrome and advertisements to every migrated tool', function () use ($read) {
    $tools = ['compress', 'split', 'rotate', 'delete-pages', 'extract-pages', 'protect', 'unlock', 'ocr', 'to-jpg', 'from-jpg', 'to-word', 'from-word', 'page-numbers', 'watermark'];

    foreach ($tools as $slug) {
        $source = $read($slug);

        expect($source)
            ->toContain('AppLayout showHeader={false}', 'ToolWorkbench')
            ->toContain('ToolProgressDialog', 'FloatingInterstitial', 'placement="tool-interstitial"')
            ->toContain('showResultAd={false}', 'privacyTtlMinutes={limits.ttlMinutes}')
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
        ->toContain('Compression level', 'ToolOptionCards', 'ToolSingleFileStage')
        ->toContain('compression_level', 'noReduction', 'retryLevel', 'compression_retry')
        ->toContain('Compressing and verifying', 'Try {capitalize(result.retryLevel)}')
        ->toContain("tone: result.success ? 'success' : 'warning'", 'successActions')
        ->not->toContain('if (value.noReduction) setProgressOpen(false)')
        ->toContain('/pdf/compress/inspect', '/pdf/compress/process');
});

it('migrates split with modes, range editing and dialog multi-file results', function () use ($read) {
    $source = $read('split');

    expect($source)
        ->toContain('Split mode', 'Extract pages', 'Split by ranges', 'Every page')
        ->toContain('downloadAllUrl', 'Download all', 'maxOutputs', 'files: result.files.map')
        ->toContain('process.data.ranges', 'Add range', 'output ')
        ->not->toContain('FileMultiResult')
        ->toContain('/pdf/split/inspect', '/pdf/split/process');
});

it('migrates rotate with quick controls, scope segmentation and preview rotation', function () use ($read) {
    $source = $read('rotate');

    expect($source)
        ->toContain('90° left', '90° right', '180°', 'ToolSegmentedControl')
        ->toContain('rotation={rotation.degrees}', 'ToolOptionCards')
        ->toContain('parsePageRange', 'Enter at least one valid page to rotate.')
        ->toContain('/pdf/rotate/inspect', '/pdf/rotate/process');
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
        ->and($unlock)
        ->toContain('autoComplete="current-password"', 'Show password', 'Hide password')
        ->toContain('never stored or logged');
});

it('migrates OCR and PDF to Word with status notices and language sync', function () use ($read) {
    $ocr = $read('ocr');
    $word = $read('to-word');

    expect($ocr)
        ->toContain('statusCopy', 'image_only', 'mixed', 'searchable')
        ->toContain('NativeSelect', 'languages.length > 1', 'will receive a text layer')
        ->and($word)
        ->toContain('descriptions[inspection.documentType]', 'ocrRequired', 'NativeSelect')
        ->toContain('→ DOCX');
});

it('migrates PDF to JPG with scope segmentation, quality controls and limit states', function () use ($read) {
    $source = $read('to-jpg');

    expect($source)
        ->toContain('ToolSegmentedControl', 'Quality', 'Standard', 'High')
        ->toContain('maxRenderPages', 'overLimit', 'ToolSummaryLine')
        ->toContain('will be created', 'pdfToJpgInspection', 'pdfToJpgResult');
});

it('migrates JPG to PDF with split add-image menu, sorting, previews and object URL cleanup', function () use ($read) {
    $source = $read('from-jpg');
    $grid = file_get_contents(resource_path('js/components/tools/pdf/jpg-image-grid.tsx'));

    expect($source)
        ->toContain('Add images', 'From your device', 'Remove all images', 'Sort')
        ->toContain('JpgImageGrid', 'URL.createObjectURL', 'URL.revokeObjectURL')
        ->toContain('page_size', 'orientation', 'images → ')
        ->and($grid)
        ->toContain('draggable', 'onDrop', 'Move ', 'Add more images');
});

it('migrates Word to PDF with DOCX fallback, package summary and security notice', function () use ($read) {
    $source = $read('from-word');

    expect($source)
        ->toContain('.docx', 'Package summary', 'claimFileHandoff')
        ->toContain('Inspecting package', 'Converting with LibreOffice')
        ->toContain('passed security inspection')
        ->toContain('ToolSingleFileStage');
});

it('migrates page numbers and watermark with live previews and full control sets', function () use ($read) {
    $numbers = $read('page-numbers');
    $watermark = $read('watermark');

    expect($numbers)
        ->toContain('ToolSegmentedControl', 'Position', 'previewText', 'ToolFilePreview')
        ->toContain('top-left', 'bottom-right', 'number-of-total')
        ->toContain('starting_number', 'font_size')
        ->and($watermark)
        ->toContain('Approximate preview', 'ToolFilePreview', 'ToolOptionCards')
        ->toContain('opacity', 'rotation', 'font_size', 'maxTextLength')
        ->toContain('printable English letters');
});
