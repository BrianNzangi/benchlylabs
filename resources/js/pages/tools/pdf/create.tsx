import {FormEvent, useEffect, useRef, useState, type MouseEvent} from 'react';
import {useForm} from '@inertiajs/react';
import {Download, PencilLine, RotateCcw, X} from '@/components/icons';
import {Progress, ProgressLabel, ProgressValue} from '@/components/ui/progress';
import {FloatingInterstitial} from '@/components/ads/floating-interstitial';
import {FileWorkflowActions} from '@/components/tools/file-workflow-actions';
import {ToolGrid} from '@/components/tools/tool-grid';
import {ToolProgressPanel, type ToolProgressResult} from '@/components/tools/tool-progress-panel';
import {ToolFaq} from '@/components/tools/tool-supporting-content';
import {ToolWorkbench} from '@/components/tools/tool-workbench';
import {CreatePdfCanvas} from '@/components/tools/pdf/create-pdf-canvas';
import {CreatePdfInspector} from '@/components/tools/pdf/create-pdf-inspector';
import {CreatePdfPageRail} from '@/components/tools/pdf/create-pdf-page-rail';
import {CreatePdfToolbar} from '@/components/tools/pdf/create-pdf-toolbar';
import {SeoHead} from '@/components/seo-head';
import {usePdfDocumentEditor} from '@/hooks/use-pdf-document-editor';
import {AppLayout} from '@/layouts/app-layout';
import {track} from '@/lib/analytics';
import {formatFileSize} from '@/lib/format-file-size';
import {toServerDocument, validateDocument, type PdfElementType} from '@/lib/pdf-editor-model';
import type {FileActionManifest} from '@/lib/file-router';
import type {AdConfig, CreatePdfLimits, CreatePdfResult, Seo, Tool} from '@/types';

type Props = {tool: Tool; relatedTools: Tool[]; seo: Seo; ads: AdConfig; limits: CreatePdfLimits; fileActionManifest: FileActionManifest; flash?: {createPdfResult?: CreatePdfResult | null}};

export default function CreatePdf({tool, relatedTools, seo, ads, limits, fileActionManifest, flash}: Props) {
    const editor = usePdfDocumentEditor(limits);
    const form = useForm<{document: string; images: File[]}>({document: '', images: []});
    const [activePage, setActivePage] = useState(0);
    const [snapEnabled, setSnapEnabled] = useState(true);
    const [result, setResult] = useState<CreatePdfResult | null>(flash?.createPdfResult ?? null);
    const [errors, setErrors] = useState<string[]>([]);
    const [stage, setStage] = useState<'idle' | 'uploading' | 'processing'>('idle');
    const [hostWidth, setHostWidth] = useState(0);
    const imageInput = useRef<HTMLInputElement>(null);
    const canvasHost = useRef<HTMLDivElement>(null);
    const keyboard = useRef<(event: KeyboardEvent) => void>(() => {});

    const pageWidth = editor.dimensions.width;
    const pageHeight = editor.dimensions.height;
    const fitScale = Math.max(0.3, Math.min((hostWidth > 0 ? hostWidth - 56 : 620) / pageWidth, 1.15));
    const scale = fitScale * editor.zoom;
    const selection = editor.selection;
    const selectedElement = editor.selectedElement;
    const elementCount = editor.document.pages.flatMap(page => page.elements).length;
    const interstitialVisible = !result && elementCount > 0 && stage === 'idle' && !form.processing && !selection && !editor.editingId;

    useEffect(() => track('tool_viewed', {tool: 'create-pdf'}), []);
    useEffect(() => { if (flash?.createPdfResult) setResult(flash.createPdfResult); }, [flash?.createPdfResult]);
    useEffect(() => { if (selection) setActivePage(selection.pageIndex); }, [selection]);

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

        if (event.key === 'Escape') {
            editor.setEditingId(null);
            editor.select(null);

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

        const document = JSON.stringify(toServerDocument(editor.document));
        if (new Blob([document]).size > limits.maxPayloadBytes) {
            setErrors(['The document is too large. Reduce its content and try again.']);
            return;
        }

        track('tool_started', {tool: 'create-pdf', page_count: String(editor.document.pages.length), element_count: String(elementCount)});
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
    };

    const submitLabel = stage === 'processing' ? 'Creating PDF…' : stage === 'uploading' ? 'Uploading…' : 'Download PDF';
    const dialogResult: ToolProgressResult | null = result ? {
        filename: result.filename,
        size: result.fileSize,
        metrics: [{label: 'Pages', value: String(result.pageCount)}, {label: 'Elements', value: String(result.elementCount)}, {label: 'Images', value: String(result.imageCount)}],
        downloadUrl: result.downloadUrl,
        downloadLabel: 'Download PDF',
        expiresAt: result.expiresAt,
    } : null;
    const download = (event: MouseEvent<HTMLAnchorElement>) => { event.preventDefault(); track('download_started', {tool: 'create-pdf'}); if (result) { const link = document.createElement('a'); link.href = result.downloadUrl; link.rel = 'noopener'; document.body.appendChild(link); link.click(); link.remove(); } };
    const actionButton = <button type="submit" form="create-pdf-form" disabled={form.processing} aria-label={submitLabel} className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full bg-brand-secondary px-3 text-sm font-semibold text-white transition-colors hover:bg-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:cursor-not-allowed disabled:opacity-40 sm:px-5"><Download aria-hidden="true" size={15}/><span className="hidden sm:inline">{submitLabel}</span></button>;

    return <AppLayout showHeader={false} showFooter={false}><SeoHead seo={seo}/>
        <input ref={imageInput} type="file" accept="image/jpeg,image/png,.jpg,.jpeg,.png" multiple className="sr-only" tabIndex={-1} aria-hidden="true" onChange={event => { const files = Array.from(event.target.files ?? []); event.target.value = ''; void addImages(files); }}/>

        <ToolWorkbench
            title={tool.name}
            description="Create a new PDF from a blank canvas with text, shapes, images, highlights and multiple pages."
            ads={ads}
            feedbackToolId="create-pdf"
            actions={result ? undefined : <div className="flex items-center gap-2">
                <button type="button" onClick={reset} aria-label="Reset document" className="inline-flex min-h-10 items-center gap-1.5 rounded-full border bg-white px-3 text-sm font-semibold text-slate-700 transition-colors hover:text-brand-secondary sm:px-4"><RotateCcw aria-hidden="true" size={15}/><span className="hidden sm:inline">Reset</span></button>
                {actionButton}
            </div>}
            toolbar={result ? undefined : <CreatePdfToolbar canUndo={editor.canUndo} canRedo={editor.canRedo} hasSelection={Boolean(selectedElement)} zoom={editor.zoom} elementCount={elementCount} snapEnabled={snapEnabled} onAddElement={addElement} onAddImage={() => imageInput.current?.click()} onUndo={editor.undo} onRedo={editor.redo} onZoomIn={editor.zoomIn} onZoomOut={editor.zoomOut} onFit={editor.fitZoom} onDelete={() => { if (selection) editor.removeElement(selection.pageIndex, selection.elementId); }} onApplyLayout={layout => editor.applyLayout(layout, activePage)} onToggleSnap={() => setSnapEnabled(value => !value)}/>}
            privacyTtlMinutes={limits.ttlMinutes}
            supporting={<>
                <div className="grid gap-5 sm:grid-cols-2">
                    <section className="rounded-lg bg-brand-soft p-5">
                        <h2 className="font-semibold">How to create a PDF</h2>
                        <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm leading-6 text-slate-600">
                            <li>Start with a blank page or add more pages.</li>
                            <li>Add text, shapes, images, highlights or a checkmark.</li>
                            <li>Drag and resize elements to lay out the document.</li>
                            <li>Download your finished PDF.</li>
                        </ol>
                    </section>
                    <section className="rounded-lg bg-emerald-50 p-5">
                        <h2 className="font-semibold">Private by design</h2>
                        <p className="mt-2 text-sm leading-6 text-slate-600">The document and images are uploaded only when you download. Nothing is uploaded while you edit.</p>
                    </section>
                </div>
                <ToolFaq faqs={[
                    {question: 'Is there a page limit?', answer: `Yes. A document can contain up to ${limits.maxPages} pages in one export.`},
                    {question: 'Can I add images to a page?', answer: 'Yes. Add a JPG or PNG image to any page, then drag and resize it. Images are checked before the PDF is created.'},
                    {question: 'Is my document uploaded while I edit?', answer: 'No. Editing happens in your browser. The document and images are uploaded only when you choose to create the PDF.'},
                    {question: 'When are my files deleted?', answer: `Uploaded images and the generated PDF are removed from private temporary storage after ${limits.ttlMinutes} minutes.`},
                    {question: 'Can I move an element to another page?', answer: 'Yes. Select the element and move it to another page. You can also copy it and paste it onto a different page.'},
                ]}/>
            </>}
            related={relatedTools.length > 0 ? <>
                <h2 className="text-2xl font-bold">Related tools</h2>
                <div className="mt-5"><ToolGrid tools={relatedTools}/></div>
            </> : undefined}
            toolbarScroll={false}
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
                onDownload={download}
                actions={<FileWorkflowActions file={null} sourceFormat={null} manifest={fileActionManifest} currentToolId="create-pdf" layout="stacked" startAgainLabel="Create another PDF" onStartAgain={reset}/>}
                readyTitle="Your PDF is ready"
            /> : <form id="create-pdf-form" onSubmit={submit} data-tool-upload tabIndex={-1} className="outline-none">
                        <div className="rounded-xl border bg-white px-4 py-3">
                            <div className="flex items-center gap-2">
                                <PencilLine aria-hidden="true" size={16} className="shrink-0 text-brand-secondary"/>
                                <label htmlFor="document-name" className="sr-only">Document name</label>
                                <input id="document-name" value={editor.document.name} maxLength={limits.maxNameLength} onChange={event => editor.setName(event.target.value)} className="min-w-0 flex-1 border-0 border-b border-transparent bg-transparent px-0 py-1 text-lg font-bold text-brand-strong outline-none focus:border-brand-secondary"/>
                                <span className="hidden shrink-0 text-xs font-medium text-slate-500 sm:inline">{editor.document.pages.length} {editor.document.pages.length === 1 ? 'page' : 'pages'} · {elementCount} {elementCount === 1 ? 'element' : 'elements'}</span>
                            </div>
                            {editor.draftRestored && <div className="mt-2 flex flex-wrap items-center gap-2 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
                                <span className="flex-1">Draft restored from this device. Images are not restored; re-add them if needed.</span>
                                <button type="button" onClick={editor.discardDraft} className="rounded-md p-1 hover:bg-amber-100" aria-label="Dismiss draft notice"><X size={14}/></button>
                            </div>}
                        </div>

                        <div className="mt-4 grid gap-4 lg:grid-cols-[104px_minmax(0,1fr)] xl:grid-cols-[104px_minmax(0,1fr)_288px]">
                            <CreatePdfPageRail document={editor.document} pageWidth={pageWidth} pageHeight={pageHeight} images={editor.images} activePage={activePage} maxPages={limits.maxPages} onSelectPage={choosePage} onAddPage={addPage} onDuplicatePage={duplicatePage} onDeletePage={deletePage} onMovePage={movePage}/>

                            <div ref={canvasHost} className="min-w-0 overflow-auto rounded-xl border bg-slate-100 p-3 sm:p-4">
                                <CreatePdfCanvas document={editor.document} pageIndex={activePage} pageWidth={pageWidth} pageHeight={pageHeight} scale={scale} selection={selection} editingId={editor.editingId} images={editor.images} snapEnabled={snapEnabled} onSelect={editor.select} onBeginTransaction={editor.beginTransaction} onEndTransaction={editor.endTransaction} onUpdate={editor.updateElement} onEdit={editor.setEditingId} onEditingDone={() => { editor.endTransaction(); editor.setEditingId(null); }}/>
                                <p className="mt-3 text-center text-xs text-slate-500">Click to select · drag to move · double-click text to edit · rulers and snap guides help with alignment</p>
                            </div>

                            <CreatePdfInspector element={selectedElement} pageIndex={activePage} document={editor.document} limits={limits} onUpdate={patch => { if (selection) editor.updateElement(selection.pageIndex, selection.elementId, patch); }} onRemove={() => { if (selection) editor.removeElement(selection.pageIndex, selection.elementId); }} onLayer={editor.moveLayer} onPageSize={editor.setPageSize} onOrientation={editor.setOrientation}/>
                        </div>

                        {errors.length > 0 && <div role="alert" aria-live="assertive" className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"><p className="font-semibold">The PDF was not created.</p><ul className="mt-1 list-disc space-y-1 pl-5">{errors.map(error => <li key={error}>{error}</li>)}</ul></div>}
                        {stage === 'uploading' && form.progress && <Progress value={form.progress.percentage ?? 0} className="mt-4 w-full"><ProgressLabel>Upload progress</ProgressLabel><ProgressValue/></Progress>}
                        {stage === 'processing' && <p role="status" aria-live="polite" className="mt-4 text-center text-sm font-semibold text-slate-600">Creating your PDF…</p>}

                        <div className="mt-6 flex flex-col items-center gap-3">
                            <button type="submit" form="create-pdf-form" disabled={form.processing} className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-brand-secondary px-5 font-semibold text-white transition-colors hover:bg-brand-primary disabled:cursor-not-allowed disabled:opacity-40 sm:hidden"><Download aria-hidden="true" size={17}/>{submitLabel}</button>
                            <p className="text-center text-xs text-slate-400">Generated PDFs use Helvetica-compatible fonts and printable Latin-1 text. Images are uploaded only on download{editor.images.length > 0 ? ` · ${formatFileSize(editor.images.reduce((total, image) => total + image.file.size, 0))}` : ''}.</p>
                        </div>
                    </form>}
        </ToolWorkbench>
        <FloatingInterstitial placement="tool-interstitial" config={ads} visible={interstitialVisible}/>
    </AppLayout>;
}
