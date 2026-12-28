import {FormEvent, useEffect, useRef, useState, type MouseEvent} from 'react';
import {router, useForm} from '@inertiajs/react';
import {Download, PencilLine, RotateCcw, X} from '@/components/icons';
import {Progress, ProgressLabel, ProgressValue} from '@/components/ui/progress';
import {FloatingInterstitial} from '@/components/ads/floating-interstitial';
import {FileWorkflowActions} from '@/components/tools/file-workflow-actions';
import {ToolProgressPanel, type ToolProgressResult} from '@/components/tools/tool-progress-panel';
import {ToolSidebar, ToolSidebarPrimaryButton, ToolSidebarSecondaryButton, ToolSidebarSection} from '@/components/tools/tool-sidebar';
import {ToolResultSidebar} from '@/components/tools/tool-result-sidebar';
import {ToolWorkbench} from '@/components/tools/tool-workbench';
import {ToolWorkspaceHeader} from '@/components/tools/tool-workspace-header';
import {CreatePdfCanvas} from '@/components/tools/pdf/create-pdf-canvas';
import type {CreatePdfFlowEditorHandle} from '@/components/tools/pdf/create-pdf-flow-editor';
import {CreatePdfHeaderFooterSettings, type HeaderFooterBand, type HeaderFooterFieldKey, type HeaderFooterScope} from '@/components/tools/pdf/create-pdf-header-footer';
import {CreatePdfInspector} from '@/components/tools/pdf/create-pdf-inspector';
import {CreatePdfLayoutSelect} from '@/components/tools/pdf/create-pdf-layout-picker';
import {CreatePdfPageRail} from '@/components/tools/pdf/create-pdf-page-rail';
import {CreatePdfTextFormatting} from '@/components/tools/pdf/create-pdf-text-formatting';
import {CreatePdfToolbar} from '@/components/tools/pdf/create-pdf-toolbar';
import {SeoHead} from '@/components/seo-head';
import {usePdfDocumentEditor} from '@/hooks/use-pdf-document-editor';
import {useMediaQuery} from '@/hooks/use-media-query';
import {AppLayout} from '@/layouts/app-layout';
import {track} from '@/lib/analytics';
import {DEFAULT_FLOW_FORMAT, countDocumentWords, type FlowFormatState} from '@/lib/pdf-flow';
import {createHeaderFooter, type HeaderFooterZone, type PdfHeaderFooter} from '@/lib/pdf-header-footer';
import {formatFileSize} from '@/lib/format-file-size';
import {cn} from '@/lib/utils';
import {toServerDocument, validateDocument, type PdfElementType, type PdfLayoutId} from '@/lib/pdf-editor-model';
import type {FileActionManifest} from '@/lib/file-router';
import type {AdConfig, CreatePdfLimits, CreatePdfResult, Seo, Tool} from '@/types';

type Props = {tool: Tool; relatedTools: Tool[]; seo: Seo; ads: AdConfig; limits: CreatePdfLimits; fileActionManifest: FileActionManifest; flash?: {createPdfResult?: CreatePdfResult | null}};

export default function CreatePdf({tool, relatedTools, seo, ads, limits, fileActionManifest, flash}: Props) {
    const editor = usePdfDocumentEditor(limits);
    const form = useForm<{document: string; images: File[]}>({document: '', images: []});
    const [activePage, setActivePage] = useState(0);
    const [sidebarTab, setSidebarTab] = useState<'document' | 'settings'>('document');
    const [flowFormat, setFlowFormat] = useState<FlowFormatState>(DEFAULT_FLOW_FORMAT);
    const [headerFooterField, setHeaderFooterField] = useState<HeaderFooterFieldKey>('all-header-center');
    const [snapEnabled, setSnapEnabled] = useState(true);
    const isWideEditor = useMediaQuery('(min-width: 1280px)');
    const [result, setResult] = useState<CreatePdfResult | null>(flash?.createPdfResult ?? null);
    const [errors, setErrors] = useState<string[]>([]);
    const [stage, setStage] = useState<'idle' | 'uploading' | 'processing'>('idle');
    const [hostWidth, setHostWidth] = useState(0);
    const imageInput = useRef<HTMLInputElement>(null);
    const headerFooterImageInput = useRef<HTMLInputElement>(null);
    const headerFooterImageTarget = useRef<{scope: HeaderFooterScope; band: HeaderFooterBand}>({scope: 'all', band: 'header'});
    const canvasHost = useRef<HTMLDivElement>(null);
    const flowEditorRef = useRef<CreatePdfFlowEditorHandle>(null);
    const caretRequestRef = useRef<{pageId: string; offset: number} | null>(null);
    const keyboard = useRef<(event: KeyboardEvent) => void>(() => {});

    const pageWidth = editor.dimensions.width;
    const pageHeight = editor.dimensions.height;
    const editorChrome = isWideEditor ? 312 : 72;
    const fitScale = Math.max(0.3, Math.min((hostWidth > 0 ? hostWidth - editorChrome : 620) / pageWidth, 1.15));
    const scale = fitScale * editor.zoom;
    const selection = editor.selection;
    const selectedElement = editor.selectedElement;
    const elementCount = editor.document.pages.flatMap(page => page.elements).length;
    const wordCount = countDocumentWords(editor.document);
    const hasContent = wordCount > 0 || elementCount > 0;
    const currentPage = editor.document.pages[activePage] ?? editor.document.pages[0];
    const headerFooterConfig = editor.document.headerFooter ?? createHeaderFooter();
    const interstitialVisible = !result && hasContent && stage === 'idle' && !form.processing && !selection;

    useEffect(() => track('tool_viewed', {tool: 'create-pdf'}), []);
    useEffect(() => { if (flash?.createPdfResult) setResult(flash.createPdfResult); }, [flash?.createPdfResult]);
    useEffect(() => { if (selection) setActivePage(selection.pageIndex); }, [selection]);
    useEffect(() => { if (selection) setSidebarTab('settings'); }, [selection]);
    useEffect(() => {
        if (activePage > editor.document.pages.length - 1) {
            setActivePage(Math.max(0, editor.document.pages.length - 1));
        }
    }, [activePage, editor.document.pages.length]);

    useEffect(() => {
        const element = canvasHost.current;
        if (!element) {
            return;
        }

        const observer = new ResizeObserver(entries => setHostWidth(entries[0]?.contentRect.width ?? 0));
        observer.observe(element);

        return () => observer.disconnect();
    }, []);

    keyboard.current = (event: KeyboardEvent) => {
        const target = event.target as HTMLElement | null;
        if (event.key === 'Escape') {
            editor.select(null);

            return;
        }

        if (target && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))) {
            return;
        }

        if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'z') {
            event.preventDefault();
            if (event.shiftKey) {
                editor.redo();
            } else {
                editor.undo();
            }

            return;
        }

        if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'y') {
            event.preventDefault();
            editor.redo();

            return;
        }

        if (!selection) {
            return;
        }

        if (event.key === 'Delete' || event.key === 'Backspace') {
            event.preventDefault();
            editor.removeElement(selection.pageIndex, selection.elementId);

            return;
        }

        if (!selectedElement) {
            return;
        }

        const amount = event.shiftKey ? 10 : 1;
        const delta = {
            ArrowLeft: {x: selectedElement.x - amount},
            ArrowRight: {x: selectedElement.x + amount},
            ArrowUp: {y: selectedElement.y - amount},
            ArrowDown: {y: selectedElement.y + amount},
        }[event.key];

        if (delta) {
            event.preventDefault();
            editor.updateElement(selection.pageIndex, selection.elementId, delta);
        }
    };

    useEffect(() => {
        const handler = (event: KeyboardEvent) => keyboard.current(event);
        window.addEventListener('keydown', handler);

        return () => window.removeEventListener('keydown', handler);
    }, []);

    const clearErrors = () => {
        setErrors([]);
        form.clearErrors();
    };

    const addElement = (type: PdfElementType) => {
        clearErrors();
        const element = editor.addElement(type, activePage);
        if (!element) {
            setErrors(['This page has reached the element limit.']);
            return;
        }
        setActivePage(activePage);
    };

    const applyLayout = (layout: PdfLayoutId) => {
        clearErrors();
        caretRequestRef.current = null;
        editor.applyLayout(layout, activePage);
        setFlowFormat({...DEFAULT_FLOW_FORMAT});
    };

    const handleFlowFocus = (pageIndex: number) => {
        setActivePage(pageIndex);
        setSidebarTab('settings');
        editor.select(null);
    };

    const handleFlowOverflow = (pageIndex: number, keepHtml: string, overflowHtml: string, caretOffsetInOverflow: number | null) => {
        const result = editor.applyPageOverflow(pageIndex, keepHtml, overflowHtml);
        if (!result) {
            setErrors([`You can have up to ${limits.maxPages} pages.`]);
            return false;
        }

        if (caretOffsetInOverflow !== null) {
            caretRequestRef.current = {pageId: result.pageId, offset: caretOffsetInOverflow};
            setActivePage(result.pageIndex);
            setSidebarTab('settings');
            setFlowFormat({...DEFAULT_FLOW_FORMAT});
        }

        return true;
    };

    const handlePullFromNext = (pageIndex: number, nextBody: string) => {
        editor.updateNextPageAfterPull(pageIndex, nextBody);
    };

    const resetFlowFormat = () => setFlowFormat({...DEFAULT_FLOW_FORMAT});

    const patchHeaderFooterZone = (scope: HeaderFooterScope, band: HeaderFooterBand, patch: Partial<HeaderFooterZone>, record = false) => {
        editor.updateHeaderFooter(config => {
            const key = scope === 'first' ? (band === 'header' ? 'firstHeader' : 'firstFooter') : band;

            return {...config, [key]: {...config[key], ...patch}};
        }, record);
    };

    const appendHeaderFooterToken = (token: string) => {
        const [scope, band, zone] = headerFooterField.split('-') as [HeaderFooterScope, HeaderFooterBand, 'left' | 'center' | 'right'];
        editor.beginTransaction();
        editor.updateHeaderFooter(config => {
            const key = scope === 'first' ? (band === 'header' ? 'firstHeader' : 'firstFooter') : band;

            return {...config, [key]: {...config[key], [zone]: `${config[key][zone]}${token}`}};
        }, false);
        editor.endTransaction();
    };

    const openHeaderFooterImagePicker = (scope: HeaderFooterScope, band: HeaderFooterBand) => {
        headerFooterImageTarget.current = {scope, band};
        if (headerFooterImageInput.current) {
            headerFooterImageInput.current.value = '';
            headerFooterImageInput.current.click();
        }
    };

    const addHeaderFooterImage = async (file?: File | null) => {
        if (!file) {
            return;
        }

        clearErrors();
        try {
            const {asset, index} = await editor.addImage(file);
            const height = 24;
            const width = Math.max(24, Math.min(140, Math.round((asset.width / asset.height) * height)));
            const {scope, band} = headerFooterImageTarget.current;
            patchHeaderFooterZone(scope, band, {left: '', leftImageIndex: index, leftImageWidth: width, leftImageHeight: height}, true);
        } catch (error) {
            setErrors([error instanceof Error ? error.message : 'That image could not be added.']);
        }
    };

    const removeHeaderFooterImage = (scope: HeaderFooterScope, band: HeaderFooterBand) => {
        patchHeaderFooterZone(scope, band, {leftImageIndex: null, leftImageWidth: undefined, leftImageHeight: undefined}, true);
    };

    const addImages = async (files: File[]) => {
        clearErrors();
        for (const file of files) {
            try {
                const {asset, index} = await editor.addImage(file);
                const element = editor.addElement('image', activePage, asset, index);
                if (!element) {
                    setErrors(['This page has reached the element limit.']);
                    break;
                }
            } catch (error) {
                setErrors(current => Array.from(new Set([...current, error instanceof Error ? error.message : 'That image could not be added.'])));
            }
        }
    };

    const choosePage = (index: number) => {
        setActivePage(index);
        editor.select(null);
        caretRequestRef.current = null;
        resetFlowFormat();
    };

    const addPage = () => {
        const index = editor.addPage();
        if (index < 0) {
            setErrors([`You can have up to ${limits.maxPages} pages.`]);
            return;
        }
        setActivePage(index);
    };

    const duplicatePage = (index: number) => {
        const next = editor.duplicatePage(index);
        if (next < 0) {
            setErrors([`You can have up to ${limits.maxPages} pages.`]);
            return;
        }
        setActivePage(next);
    };

    const deletePage = (index: number) => {
        editor.deletePage(index);
        setActivePage(Math.max(0, activePage - 1));
    };

    const movePage = (from: number, to: number) => {
        editor.movePage(from, to);
        setActivePage(to);
    };

    const submit = (event: FormEvent) => {
        event.preventDefault();
        clearErrors();

        if (form.processing) {
            return;
        }

        const validation = validateDocument(editor.document, editor.images, limits);
        if (validation.length > 0) {
            setErrors(validation);
            return;
        }

        const document = JSON.stringify(toServerDocument(editor.document, limits));
        if (new Blob([document]).size > limits.maxPayloadBytes) {
            setErrors(['The document is too large. Reduce its content and try again.']);
            return;
        }

        track('tool_started', {tool: 'create-pdf', page_count: String(editor.document.pages.length), element_count: String(wordCount)});
        form.transform(() => ({document, images: editor.images.map(image => image.file)}));
        form.post('/pdf/create', {
            forceFormData: true,
            preserveScroll: true,
            onStart: () => setStage('uploading'),
            onProgress: progress => {
                if ((progress?.percentage ?? 0) >= 100) {
                    setStage('processing');
                }
            },
            onSuccess: page => {
                const value = (page.props.flash as {createPdfResult?: CreatePdfResult})?.createPdfResult;
                if (!value) {
                    setErrors(['The server completed the request but did not return a PDF. Please try again.']);
                    track('tool_failed', {tool: 'create-pdf', failure_category: 'missing_result'});
                    return;
                }

                setResult(value);
                editor.discardDraft();
                track('tool_completed', {tool: 'create-pdf', page_count: String(value.pageCount), element_count: String(value.elementCount), image_count: String(value.imageCount)});
            },
            onError: value => {
                const messages = Object.values(value).filter((message): message is string => typeof message === 'string');
                setErrors(messages.length > 0 ? Array.from(new Set(messages)) : ['We could not create this PDF. Please try again.']);
                track('tool_failed', {tool: 'create-pdf', failure_category: 'validation_or_processing'});
            },
            onFinish: () => setStage('idle'),
        });
    };

    const reset = () => {
        editor.reset();
        form.reset();
        form.clearErrors();
        setResult(null);
        setErrors([]);
        setStage('idle');
        setActivePage(0);
        setSidebarTab('document');
        caretRequestRef.current = null;
        resetFlowFormat();
    };

    const submitLabel = stage === 'processing' ? 'Creating PDF…' : stage === 'uploading' ? 'Uploading…' : 'Download PDF';
    const dialogResult: ToolProgressResult | null = result ? {
        title: 'Your PDF is ready',
        summary: `${result.pageCount} ${result.pageCount === 1 ? 'page' : 'pages'} · ${formatFileSize(result.fileSize)}`,
        filename: result.filename,
        size: result.fileSize,
        metrics: [{label: 'Pages', value: String(result.pageCount)}, {label: 'Elements', value: String(result.elementCount)}, {label: 'Images', value: String(result.imageCount)}],
        downloadUrl: result.downloadUrl,
        downloadLabel: 'Download PDF',
        expiresAt: result.expiresAt,
    } : null;
    const download = (event: MouseEvent<HTMLAnchorElement>) => { event.preventDefault(); track('download_started', {tool: 'create-pdf'}); if (result) { const link = document.createElement('a'); link.href = result.downloadUrl; link.rel = 'noopener'; document.body.appendChild(link); link.click(); link.remove(); } };
    const cancelProcessing = () => { router.cancelAll(); setStage('idle'); setErrors([]); };
    const actionButton = <button type="submit" form="create-pdf-form" disabled={form.processing} aria-label={submitLabel} className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full bg-brand-secondary px-3 text-sm font-semibold text-white transition-colors hover:bg-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:cursor-not-allowed disabled:opacity-40 sm:px-5"><Download aria-hidden="true" size={15}/><span className="hidden sm:inline">{submitLabel}</span></button>;
    const sidebar = result && dialogResult ? <ToolResultSidebar
        tool={tool}
        toolId="create-pdf"
        result={dialogResult}
        relatedTools={relatedTools}
        ttlMinutes={limits.ttlMinutes}
        onDownload={download}
        onKeepEditing={() => setResult(null)}
        onNewTask={reset}
        onDeleteFiles={reset}
    /> : <ToolSidebar
        title={tool.name}
        description="Create a new PDF from a blank canvas with text, shapes, images, highlights and multiple pages."
        empty={false}
        icon={tool.icon}
        iconUrl={tool.iconUrl}
        iconBackground={tool.iconBackground}
        settingsDisabled={form.processing || Boolean(result)}
        actions={<>
            <ToolSidebarPrimaryButton type="submit" disabled={form.processing || Boolean(result)}>{form.processing ? submitLabel : 'Download PDF'}</ToolSidebarPrimaryButton>
            <ToolSidebarSecondaryButton type="button" onClick={reset} disabled={form.processing}><RotateCcw aria-hidden="true" size={15}/>New task</ToolSidebarSecondaryButton>
        </>}
    >
        <div role="tablist" aria-label="Create PDF sidebar" className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
            {([
                {id: 'document', label: 'Document'},
                {id: 'settings', label: 'Settings'},
            ] as const).map(tab => <button
                key={tab.id}
                type="button"
                role="tab"
                id={`create-pdf-tab-${tab.id}`}
                aria-selected={sidebarTab === tab.id}
                aria-controls={`create-pdf-panel-${tab.id}`}
                tabIndex={sidebarTab === tab.id ? 0 : -1}
                onClick={() => setSidebarTab(tab.id)}
                className={cn(
                    'inline-flex min-h-9 items-center justify-center rounded-lg px-3 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary',
                    sidebarTab === tab.id ? 'bg-white text-brand-heading shadow-sm ring-1 ring-slate-200' : 'text-slate-600 hover:text-brand-heading',
                )}
            >{tab.label}</button>)}
        </div>

        {sidebarTab === 'document' ? <div role="tabpanel" id="create-pdf-panel-document" aria-labelledby="create-pdf-tab-document" className="space-y-5">
            <ToolSidebarSection title="Document name">
                <label htmlFor="document-name" className="sr-only">Document name</label>
                <div className="flex items-center overflow-hidden rounded-lg border bg-white focus-within:border-brand-secondary focus-within:ring-2 focus-within:ring-brand-secondary/20">
                    <PencilLine aria-hidden="true" size={15} className="ml-3 shrink-0 text-slate-400"/>
                    <input
                        id="document-name"
                        value={editor.document.name}
                        maxLength={limits.maxNameLength}
                        onChange={event => editor.setName(event.target.value)}
                        className="min-w-0 flex-1 bg-transparent px-2.5 py-2 text-sm outline-none"
                    />
                    <span className="border-l px-3 py-2 text-sm text-slate-500">.pdf</span>
                </div>
            </ToolSidebarSection>
            <ToolSidebarSection title="Page layout">
                <CreatePdfLayoutSelect value={(currentPage?.layout ?? 'document') as PdfLayoutId} onApply={applyLayout}/>
            </ToolSidebarSection>
            <ToolSidebarSection title="Header & footer">
                <CreatePdfHeaderFooterSettings
                    config={headerFooterConfig}
                    images={editor.images}
                    activeField={headerFooterField}
                    disabled={form.processing || Boolean(result)}
                    onChange={(scope, band, zone, value) => patchHeaderFooterZone(scope, band, {[zone]: value})}
                    onDifferentFirstPageChange={value => editor.updateHeaderFooter(config => ({...config, differentFirstPage: value}), true)}
                    onFieldFocus={key => {
                        setHeaderFooterField(key);
                        editor.beginTransaction();
                    }}
                    onFieldBlur={() => editor.endTransaction()}
                    onPickImage={openHeaderFooterImagePicker}
                    onRemoveImage={removeHeaderFooterImage}
                    onInsertToken={appendHeaderFooterToken}
                />
            </ToolSidebarSection>
            <ToolSidebarSection title="Document">
                <dl className="grid grid-cols-2 gap-x-3 gap-y-2 text-xs">
                    <div><dt className="text-slate-500">Pages</dt><dd className="font-semibold">{editor.document.pages.length}</dd></div>
                    <div><dt className="text-slate-500">Words</dt><dd className="font-semibold">{wordCount}</dd></div>
                    <div><dt className="text-slate-500">Page size</dt><dd className="font-semibold capitalize">{editor.document.pageSize}</dd></div>
                    <div><dt className="text-slate-500">Orientation</dt><dd className="font-semibold capitalize">{editor.document.orientation}</dd></div>
                </dl>
            </ToolSidebarSection>
        </div> : <div role="tabpanel" id="create-pdf-panel-settings" aria-labelledby="create-pdf-tab-settings" className="space-y-5">
            {!selectedElement && <CreatePdfTextFormatting
                format={flowFormat}
                fontFamilies={limits.fonts}
                fontSizes={limits.fontSizes}
                colors={limits.colors}
                disabled={form.processing || Boolean(result)}
                onFontFamilyChange={family => flowEditorRef.current?.applyFontFamily(family)}
                onStyleChange={style => flowEditorRef.current?.applyBlockStyle(style)}
                onFontSizeChange={size => flowEditorRef.current?.applyFontSize(size)}
                onToggleBold={() => flowEditorRef.current?.toggleBold()}
                onToggleItalic={() => flowEditorRef.current?.toggleItalic()}
                onAlignChange={align => flowEditorRef.current?.applyAlign(align)}
                onColorChange={color => flowEditorRef.current?.applyColor(color)}
            />}
            <CreatePdfInspector
                element={selectedElement}
                pageIndex={activePage}
                document={editor.document}
                limits={limits}
                onUpdate={patch => { if (selection) editor.updateElement(selection.pageIndex, selection.elementId, patch); }}
                onRemove={() => { if (selection) editor.removeElement(selection.pageIndex, selection.elementId); }}
                onLayer={editor.moveLayer}
                onPageSize={editor.setPageSize}
                onOrientation={editor.setOrientation}
            />
        </div>}
    </ToolSidebar>;
    const workspaceHeader = result ? undefined : <ToolWorkspaceHeader
        title={tool.name}
        icon={tool.icon}
        iconUrl={tool.iconUrl}
        iconBackground={tool.iconBackground}
        hasTask
        summary={`${editor.document.pages.length} ${editor.document.pages.length === 1 ? 'page' : 'pages'} · ${wordCount} ${wordCount === 1 ? 'word' : 'words'}`}
        busy={form.processing}
        busyLabel={submitLabel}
        detail={editor.document.name}
        progress={form.progress?.percentage ?? null}
        onNewTask={reset}
        newTaskDisabled={form.processing}
        primaryAction={actionButton}
        onCancel={cancelProcessing}
    />;

    return <AppLayout showHeader={false} showFooter={false}><SeoHead seo={seo}/>
        <input ref={imageInput} type="file" accept="image/jpeg,image/png,.jpg,.jpeg,.png" multiple className="sr-only" tabIndex={-1} aria-hidden="true" onChange={event => { const files = Array.from(event.target.files ?? []); event.target.value = ''; void addImages(files); }}/>
        <input ref={headerFooterImageInput} type="file" accept="image/jpeg,image/png,.jpg,.jpeg,.png" className="sr-only" tabIndex={-1} aria-hidden="true" onChange={event => { const file = event.target.files?.[0]; event.target.value = ''; void addHeaderFooterImage(file); }}/>

        <ToolWorkbench
            title={tool.name}
            description="Create a new PDF from a blank canvas with text, shapes, images, highlights and multiple pages."
            ads={ads}
            feedbackToolId="create-pdf"
            app={tool}
            sidebar={sidebar}
            workspaceHeader={result ? undefined : workspaceHeader}
            hideAd={false}
            formId="create-pdf-form"
            onSubmit={submit}
            privacyTtlMinutes={limits.ttlMinutes}
        >
            {result ? <ToolProgressPanel
                toolId="create-pdf"
                open={Boolean(result)}
                label="Creating PDF"
                steps={[]}
                showSteps={false}
                stage="idle"
                progress={null}
                summary={result ? `${result.pageCount} pages · ${formatFileSize(result.fileSize)}` : 'Preparing your PDF'}
                result={dialogResult}
                errors={[]}
                ttlMinutes={limits.ttlMinutes}
                onClose={reset}
                onKeepEditing={() => setResult(null)}
                onDownload={download}
                actions={<FileWorkflowActions file={null} sourceFormat={null} manifest={fileActionManifest} currentToolId="create-pdf" layout="stacked" startAgainLabel="Create another PDF" onStartAgain={reset}/>}
                readyTitle="Your PDF is ready"
            /> : <div data-tool-upload tabIndex={-1} className="outline-none">
                        {editor.draftRestored && <div className="mb-4 flex flex-wrap items-center gap-2 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
                            <span className="flex-1">Draft restored from this device. Images are not restored; re-add them if needed.</span>
                            <button type="button" onClick={editor.discardDraft} className="rounded-md p-1 hover:bg-amber-100" aria-label="Dismiss draft notice"><X size={14}/></button>
                        </div>}

                        <CreatePdfToolbar
                            canUndo={editor.canUndo}
                            canRedo={editor.canRedo}
                            hasSelection={Boolean(selectedElement)}
                            zoom={editor.zoom}
                            elementCount={elementCount}
                            pageNumber={activePage + 1}
                            pageCount={editor.document.pages.length}
                            snapEnabled={snapEnabled}
                            format={flowFormat}
                            fontFamilies={limits.fonts}
                            fontSizes={limits.fontSizes}
                            colors={limits.colors}
                            formatDisabled={Boolean(selectedElement) || form.processing}
                            onFontFamilyChange={family => flowEditorRef.current?.applyFontFamily(family)}
                            onStyleChange={style => flowEditorRef.current?.applyBlockStyle(style)}
                            onFontSizeChange={size => flowEditorRef.current?.applyFontSize(size)}
                            onToggleBold={() => flowEditorRef.current?.toggleBold()}
                            onToggleItalic={() => flowEditorRef.current?.toggleItalic()}
                            onAlignChange={align => flowEditorRef.current?.applyAlign(align)}
                            onColorChange={color => flowEditorRef.current?.applyColor(color)}
                            onAddElement={addElement}
                            onAddImage={() => imageInput.current?.click()}
                            onUndo={editor.undo}
                            onRedo={editor.redo}
                            onZoomIn={editor.zoomIn}
                            onZoomOut={editor.zoomOut}
                            onFit={editor.fitZoom}
                            onDelete={() => { if (selection) editor.removeElement(selection.pageIndex, selection.elementId); }}
                            onToggleSnap={() => setSnapEnabled(value => !value)}
                        />

                        <div ref={canvasHost} className="min-w-0">
                            <div className="relative mx-auto flex w-full flex-col gap-3 xl:block xl:w-fit">
                                <div className="min-w-0 shrink-0 xl:absolute xl:right-full xl:top-0 xl:mr-2">
                                    <CreatePdfPageRail document={editor.document} pageWidth={pageWidth} pageHeight={pageHeight} images={editor.images} activePage={activePage} maxPages={limits.maxPages} onSelectPage={choosePage} onAddPage={addPage} onDuplicatePage={duplicatePage} onDeletePage={deletePage} onMovePage={movePage}/>
                                </div>
                                <div className="mx-auto w-fit max-w-full overflow-auto rounded-xl border bg-slate-100 p-3">
                                    <CreatePdfCanvas
                                        document={editor.document}
                                        pageIndex={activePage}
                                        pageWidth={pageWidth}
                                        pageHeight={pageHeight}
                                        scale={scale}
                                        selection={selection}
                                        images={editor.images}
                                        snapEnabled={snapEnabled}
                                        flowEditorRef={flowEditorRef}
                                        onSelect={editor.select}
                                        onBeginTransaction={editor.beginTransaction}
                                        onEndTransaction={editor.endTransaction}
                                        onUpdate={editor.updateElement}
                                        onBodyChange={editor.updatePageBody}
                                        onFlowFocus={handleFlowFocus}
                                        onFlowFormatChange={setFlowFormat}
                                        nextPageBody={editor.document.pages[activePage + 1]?.body ?? ''}
                                        initialCaretOffset={caretRequestRef.current && caretRequestRef.current.pageId === currentPage?.id ? caretRequestRef.current.offset : null}
                                        onCaretApplied={() => { caretRequestRef.current = null; }}
                                        onOverflow={handleFlowOverflow}
                                        onPullFromNext={handlePullFromNext}
                                        onHeaderFooterChange={(scope, band, zone, value) => patchHeaderFooterZone(scope, band, {[zone]: value})}
                                        onHeaderFooterFocus={key => {
                                            setHeaderFooterField(key);
                                            editor.beginTransaction();
                                        }}
                                        onHeaderFooterBlur={() => editor.endTransaction()}
                                        onHeaderFooterImageClick={openHeaderFooterImagePicker}
                                        onUndo={editor.undo}
                                        onRedo={editor.redo}
                                    />
                                </div>
                            </div>
                        </div>

                        {errors.length > 0 && <div role="alert" aria-live="assertive" className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"><p className="font-semibold">The PDF was not created.</p><ul className="mt-1 list-disc space-y-1 pl-5">{errors.map(error => <li key={error}>{error}</li>)}</ul></div>}
                        {stage === 'uploading' && form.progress && <Progress value={form.progress.percentage ?? 0} className="mt-4 w-full"><ProgressLabel>Upload progress</ProgressLabel><ProgressValue/></Progress>}
                        {stage === 'processing' && <p role="status" aria-live="polite" className="mt-4 text-center text-sm font-semibold text-slate-600">Creating your PDF…</p>}

                        <div className="mt-6 flex flex-col items-center gap-3">
                            <button type="submit" form="create-pdf-form" disabled={form.processing} className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-brand-secondary px-5 font-semibold text-white transition-colors hover:bg-brand-primary disabled:cursor-not-allowed disabled:opacity-40 sm:hidden"><Download aria-hidden="true" size={17}/>{submitLabel}</button>
                        </div>
                    </div>}
        </ToolWorkbench>
        <FloatingInterstitial placement="tool-interstitial" config={ads} visible={interstitialVisible}/>
    </AppLayout>;
}
