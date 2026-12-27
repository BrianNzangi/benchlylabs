import {FormEvent, useEffect, useRef, useState, type MouseEvent} from 'react';
import {router, useForm} from '@inertiajs/react';
import {FilePlus2, RotateCcw} from '@/components/icons';
import {FloatingInterstitial} from '@/components/ads/floating-interstitial';
import {FileWorkflowActions} from '@/components/tools/file-workflow-actions';
import {FileWorkflowHandoff} from '@/components/tools/file-workflow-handoff';
import {PdfPreviewProvider} from '@/components/tools/pdf/pdf-preview-provider';
import {RotatePagesView} from '@/components/tools/pdf/rotate-pages-view';
import {maxRotateZoom, RotateToolbar} from '@/components/tools/pdf/rotate-toolbar';
import {ToolProgressPanel, type ToolProgressResult} from '@/components/tools/tool-progress-panel';
import {ToolSingleFileStage} from '@/components/tools/tool-single-file-stage';
import {ToolSidebar, ToolSidebarPrimaryButton, ToolSidebarSecondaryButton, ToolSidebarSection} from '@/components/tools/tool-sidebar';
import {ToolResultSidebar} from '@/components/tools/tool-result-sidebar';
import {ToolWorkbench} from '@/components/tools/tool-workbench';
import {ToolWorkspaceHeader} from '@/components/tools/tool-workspace-header';
import {SeoHead} from '@/components/seo-head';
import {AppLayout} from '@/layouts/app-layout';
import {track} from '@/lib/analytics';
import {useSingleFileToolPersistence} from '@/lib/tool-persistence';
import {formatFileSize, formatNoteFileSize} from '@/lib/format-file-size';
import {scrollToToolbar} from '@/lib/scroll-to-toolbar';
import type {FileActionManifest} from '@/lib/file-router';
import type {AdConfig, RotateInspection, RotateLimits, RotateResult, Seo, Tool} from '@/types';

type RotationType = 'clockwise' | 'counterclockwise' | 'half-turn';
type Props = {tool: Tool; relatedTools: Tool[]; seo: Seo; ads: AdConfig; limits: RotateLimits; fileActionManifest: FileActionManifest; flash?: {rotateInspection?: RotateInspection | null; rotateResult?: RotateResult | null}};
type RotateProcess = {operation: string; capability: string; page_rotations: Record<string, number>; output_name: string};

const toolId = 'rotate-pdf';
const normalizeDegrees = (degrees: number) => ((Math.round(degrees) % 360) + 360) % 360;
const rotationType = (degrees: number): RotationType => normalizeDegrees(degrees) === 180 ? 'half-turn' : normalizeDegrees(degrees) === 270 ? 'counterclockwise' : 'clockwise';
const rotationLabel = (rotation: string) => ({clockwise: '90° right', counterclockwise: '90° left', 'half-turn': '180°', mixed: 'Mixed angles'}[rotation] ?? rotation);

export default function Rotate({tool, relatedTools, seo, ads, limits, fileActionManifest, flash}: Props) {
    const upload = useForm<{file: File | null}>({file: null});
    const process = useForm<RotateProcess>({operation: '', capability: '', page_rotations: {}, output_name: 'rotated'});
    const [inspection, setInspection] = useState<RotateInspection | null>(flash?.rotateInspection ?? null);
    const [result, setResult] = useState<RotateResult | null>(flash?.rotateResult ?? null);
    const [errors, setErrors] = useState<string[]>([]);
    const [sourceFormat, setSourceFormat] = useState<string | null>(null);
    const [progressOpen, setProgressOpen] = useState(false);
    const [stage, setStage] = useState<'idle' | 'uploading' | 'processing'>('idle');
    const [selectedPages, setSelectedPages] = useState<number[]>([]);
    const [undoStack, setUndoStack] = useState<Record<string, number>[]>([]);
    const [redoStack, setRedoStack] = useState<Record<string, number>[]>([]);
    const [zoomLevel, setZoomLevel] = useState(0);
    const fileInput = useRef<HTMLInputElement>(null);

    useSingleFileToolPersistence({
        storageKey: 'tool:rotate',
        ttlMinutes: limits.ttlMinutes,
        upload, process, inspection, setInspection, result, setResult, setProgressOpen, sourceFormat, setSourceFormat,
    });

    useEffect(() => track('tool_viewed', {tool: 'pdf_rotate'}), []);
    useEffect(() => {
        const value = flash?.rotateInspection;
        if (value) {
            setInspection(value);
            setSelectedPages([]);
            process.setData(data => ({...data, operation: value.operation, capability: value.capability, page_rotations: data.page_rotations ?? {}, output_name: data.output_name || 'rotated'}));
        }
    }, [flash?.rotateInspection]);
    useEffect(() => { const value = flash?.rotateResult; if (value) { setResult(value); setProgressOpen(true); } }, [flash?.rotateResult]);

    const rotations = process.data.page_rotations ?? {};
    const pageCount = inspection?.pageCount ?? 0;
    const rotatedCount = Object.values(rotations).filter(degrees => normalizeDegrees(degrees) !== 0).length;
    const hasUpload = Boolean(upload.data.file || inspection);
    const busy = upload.processing || process.processing;
    const displayFilename = inspection?.filename ?? upload.data.file?.name ?? 'Selected file';

    const collectErrors = (values: Record<string, string>) => setErrors(Array.from(new Set(Object.values(values).filter((item): item is string => typeof item === 'string'))));
    const resetEditor = () => {
        setSelectedPages([]);
        setUndoStack([]);
        setRedoStack([]);
        setZoomLevel(0);
    };
    const choose = (files: File[], format = 'pdf') => {
        const file = files[0];
        setErrors([]);
        setInspection(null);
        setResult(null);
        upload.setData('file', null);
        process.reset();
        setSourceFormat(null);
        resetEditor();
        if (! file) {
            return;
        }
        if (file.size > limits.maxFileSizeBytes) {
            return setErrors([`The PDF must be ${formatFileSize(limits.maxFileSizeBytes)} or smaller.`]);
        }
        if (file.type !== 'application/pdf' && ! file.name.toLowerCase().endsWith('.pdf')) {
            return setErrors(['Please choose a PDF file.']);
        }
        upload.setData('file', file);
        setSourceFormat(format);
        inspect(file);
    };
    const inspect = (file: File) => {
        setErrors([]);
        track('tool_started', {tool: 'pdf_rotate'});
        upload.transform(data => ({...data, file}));
        upload.post('/pdf/rotate/inspect', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: scrollToToolbar,
            onError: value => {
                collectErrors(value);
                track('tool_failed', {tool: 'pdf_rotate'});
            },
        });
    };
    const submit = (event: FormEvent) => {
        event.preventDefault();
        setErrors([]);
        if (! inspection || rotatedCount === 0) {
            return setErrors(['Rotate at least one page before downloading.']);
        }
        setProgressOpen(true);
        setStage('processing');
        process.transform(data => ({
            operation: data.operation,
            capability: data.capability,
            rotations: Object.fromEntries(Object.entries(data.page_rotations ?? {}).filter(([, degrees]) => normalizeDegrees(degrees) !== 0).map(([page, degrees]) => [page, rotationType(degrees)])),
            output_name: data.output_name?.trim() || 'rotated',
        }));
        process.post('/pdf/rotate/process', {
            preserveScroll: true,
            onSuccess: page => {
                const value = (page.props.flash as {rotateResult?: RotateResult}).rotateResult;
                if (value) {
                    setResult(value);
                    track('tool_completed', {tool: 'pdf_rotate', rotation: value.rotation, scope: value.scope, rotated_page_count: String(value.rotatedPageCount)});
                }
            },
            onError: values => {
                collectErrors(values);
                track('tool_failed', {tool: 'pdf_rotate'});
            },
            onFinish: () => setStage('idle'),
        });
    };
    const reset = () => {
        upload.reset();
        process.reset();
        upload.clearErrors();
        process.clearErrors();
        upload.setData('file', null);
        process.setData({operation: '', capability: '', page_rotations: {}, output_name: 'rotated'});
        setInspection(null);
        setResult(null);
        setErrors([]);
        setSourceFormat(null);
        setProgressOpen(false);
        setStage('idle');
        resetEditor();
        if (fileInput.current) {
            fileInput.current.value = '';
        }
    };
    const closeDialog = () => {
        if (process.processing) {
            router.cancelAll();
            setProgressOpen(false);
            setStage('idle');
            setErrors([]);
            setResult(null);
            if (upload.data.file) {
                inspect(upload.data.file);
            } else {
                reset();
            }

            return;
        }
        if (result) {
            reset();

            return;
        }
        setProgressOpen(false);
        setErrors([]);
    };
    const keepEditing = () => {
        setProgressOpen(false);
        setResult(null);
        setErrors([]);
        if (! upload.data.file) {
            reset();

            return;
        }
        inspect(upload.data.file);
    };
    const download = (event: MouseEvent<HTMLAnchorElement>) => {
        event.preventDefault();
        track('download_started', {tool: 'pdf_rotate'});
        if (result) {
            const link = document.createElement('a');
            link.href = result.downloadUrl;
            link.rel = 'noopener';
            document.body.appendChild(link);
            link.click();
            link.remove();
        }
    };
    const openPicker = () => fileInput.current?.click();

    const commitRotations = (next: Record<string, number>) => {
        setUndoStack(stack => [...stack.slice(-49), {...rotations}]);
        setRedoStack([]);
        process.setData('page_rotations', next);
    };
    const rotateTarget = (delta: number) => {
        const targets = selectedPages.length > 0 ? selectedPages : Array.from({length: pageCount}, (_, index) => index + 1);
        const next = {...rotations};
        targets.forEach(page => {
            const key = String(page);
            const degrees = normalizeDegrees((next[key] ?? 0) + delta);
            if (degrees === 0) {
                delete next[key];
            } else {
                next[key] = degrees;
            }
        });
        commitRotations(next);
    };
    const undo = () => {
        if (undoStack.length === 0) {
            return;
        }
        const previous = undoStack[undoStack.length - 1];
        setUndoStack(stack => stack.slice(0, -1));
        setRedoStack(stack => [...stack, {...rotations}]);
        process.setData('page_rotations', previous);
    };
    const redo = () => {
        if (redoStack.length === 0) {
            return;
        }
        const next = redoStack[redoStack.length - 1];
        setRedoStack(stack => stack.slice(0, -1));
        setUndoStack(stack => [...stack, {...rotations}]);
        process.setData('page_rotations', next);
    };
    const togglePage = (page: number) => setSelectedPages(current => current.includes(page) ? current.filter(item => item !== page) : [...current, page]);
    const selectAll = () => setSelectedPages(Array.from({length: pageCount}, (_, index) => index + 1));
    const clearSelection = () => setSelectedPages([]);

    const submitLabel = upload.processing ? 'Uploading…' : process.processing ? 'Rotating…' : 'Rotate PDF';
    const canSubmit = Boolean(inspection) && ! busy && rotatedCount > 0;
    const submitButton = <button type="submit" form="rotate-form" disabled={!canSubmit} className="inline-flex min-h-10 items-center justify-center rounded-full bg-brand-secondary px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:cursor-not-allowed disabled:opacity-40 sm:px-5">{submitLabel}</button>;
    const dialogResult: ToolProgressResult | null = result ? {
        summary: `${result.rotatedPageCount} of ${result.pageCount} ${result.pageCount === 1 ? 'page' : 'pages'} rotated · ${rotationLabel(result.rotation)}`,
        filename: result.filename,
        size: result.fileSize,
        metrics: [
            {label: 'Pages', value: String(result.pageCount)},
            {label: 'Rotated', value: String(result.rotatedPageCount)},
            {label: 'Rotation', value: rotationLabel(result.rotation)},
        ],
        downloadUrl: result.downloadUrl,
        downloadLabel: `Download ${result.filename}`,
        expiresAt: result.expiresAt,
    } : null;
    const progressSummary = inspection ? `${inspection.pageCount} ${inspection.pageCount === 1 ? 'page' : 'pages'} · ${rotatedCount} rotated` : 'Preparing your PDF';
    const interstitialVisible = Boolean(inspection) && ! result && stage === 'idle' && ! busy;
    const sidebar = result && dialogResult ? <ToolResultSidebar
        tool={tool}
        toolId={toolId}
        result={dialogResult}
        relatedTools={relatedTools}
        ttlMinutes={limits.ttlMinutes}
        onDownload={download}
        onKeepEditing={keepEditing}
        onNewTask={reset}
        onDeleteFiles={reset}
    /> : <ToolSidebar
        title={tool.name}
        description="Rotate all pages or selected pages in a PDF."
        empty={! hasUpload}
        icon={tool.icon}
        iconUrl={tool.iconUrl}
        iconBackground={tool.iconBackground}
        settingsDisabled={busy || Boolean(result)}
        actions={<>
            {! hasUpload ? <>
                <ToolSidebarPrimaryButton type="button" onClick={openPicker} disabled={upload.processing}>Choose PDF</ToolSidebarPrimaryButton>
            </> : <>
                <ToolSidebarPrimaryButton type="submit" disabled={!canSubmit || Boolean(result) || upload.processing}>{submitLabel}</ToolSidebarPrimaryButton>
                <div className="grid grid-cols-2 gap-2">
                    <ToolSidebarSecondaryButton type="button" onClick={openPicker} disabled={busy || Boolean(result)}><FilePlus2 aria-hidden="true" size={15}/>Replace</ToolSidebarSecondaryButton>
                    <ToolSidebarSecondaryButton type="button" onClick={reset} disabled={busy}><RotateCcw aria-hidden="true" size={15}/>New task</ToolSidebarSecondaryButton>
                </div>
            </>}
        </>}
    >
        {inspection && <ToolSidebarSection title="Output file name">
            <label htmlFor="rotate-output-name" className="sr-only">Output file name</label>
            <div className="flex items-center overflow-hidden rounded-lg border bg-white focus-within:border-brand-secondary focus-within:ring-2 focus-within:ring-brand-secondary/20">
                <input
                    id="rotate-output-name"
                    value={process.data.output_name ?? 'rotated'}
                    onChange={event => process.setData('output_name', event.target.value)}
                    maxLength={100}
                    placeholder="rotated"
                    className="min-w-0 flex-1 bg-transparent px-3 py-2 text-sm outline-none placeholder:text-slate-400"
                />
                <span className="border-l px-3 py-2 text-sm text-slate-500">.pdf</span>
            </div>
            <p className="mt-1.5 text-sm leading-6 text-slate-600">Name the rotated PDF that downloads.</p>
        </ToolSidebarSection>}
    </ToolSidebar>;
    const workspaceHeader = <ToolWorkspaceHeader
        title={tool.name}
        icon={tool.icon}
        iconUrl={tool.iconUrl}
        iconBackground={tool.iconBackground}
        emptyTitle="Add a PDF to start"
        emptySummary="Takes PDF · add one file"
        hasTask={hasUpload}
        summary={inspection ? `${inspection.pageCount} ${inspection.pageCount === 1 ? 'page' : 'pages'}${rotatedCount > 0 ? ` · ${rotatedCount} rotated` : ''}` : undefined}
        busy={busy}
        busyLabel={submitLabel}
        detail={inspection?.filename}
        progress={upload.progress?.percentage ?? null}
        onNewTask={reset}
        newTaskDisabled={busy}
        primaryAction={!inspection || result ? undefined : submitButton}
        onCancel={closeDialog}
    />;

    return <AppLayout showHeader={false} showFooter={false}><SeoHead seo={seo}/>
        <FileWorkflowHandoff route="/pdf/rotate" acceptedFormats={['pdf']} toolId={toolId} onClaim={(file, format) => choose([file], format)}/>
        <input ref={fileInput} type="file" accept="application/pdf,.pdf" className="sr-only" tabIndex={-1} aria-hidden="true" onChange={event => { const file = event.target.files?.[0]; event.target.value = ''; if (file) choose([file]); }}/>

        <ToolWorkbench
            title={tool.name}
            description="Rotate all pages or selected pages in a PDF."
            ads={ads}
            feedbackToolId={toolId}
            workspaceHeader={result ? undefined : workspaceHeader}
            app={tool}
            sidebar={sidebar}
            hideAd={! hasUpload}
            formId="rotate-form"
            onSubmit={submit}
            privacyTtlMinutes={limits.ttlMinutes}
        >
            {progressOpen ? (<ToolProgressPanel
                toolId={toolId}
                open={progressOpen}
                label="Rotating PDF"
                steps={[{title: 'Uploading PDF'}, {title: 'Rotating pages'}, {title: 'Ready to download'}]}
                stage={stage}
                progress={upload.progress?.percentage ?? null}
                summary={progressSummary}
                items={inspection ? [{name: inspection.filename, meta: `${inspection.pageCount} ${inspection.pageCount === 1 ? 'page' : 'pages'} · ${formatFileSize(inspection.fileSize)}`}] : []}
                result={dialogResult}
                errors={errors}
                ttlMinutes={limits.ttlMinutes}
                onClose={closeDialog}
                onKeepEditing={keepEditing}
                relatedTools={relatedTools}
                onDownload={download}
                actions={<FileWorkflowActions file={upload.data.file} sourceFormat={sourceFormat} manifest={fileActionManifest} currentToolId={toolId} layout="stacked" startAgainLabel="Rotate another PDF" onStartAgain={() => { reset(); openPicker(); }}/>}
                readyTitle="Your rotated PDF is ready"
                errorTitle="The PDF was not rotated"
            />
            ) : <>
            <PdfPreviewProvider>
                {! inspection ? <div className="w-full">
                        <ToolSingleFileStage file={upload.data.file} format={sourceFormat} accept="application/pdf,.pdf" disabled={upload.processing} onChoose={files => choose(files)} onReplace={file => choose([file])} onRemove={reset} progress={upload.progress?.percentage ?? null} notes={`PDF only · up to ${formatNoteFileSize(limits.maxFileSizeBytes)} · deleted after ${limits.ttlMinutes} min`} >
                        </ToolSingleFileStage>
                        {errors.length > 0 && <div role="alert" className="mx-auto mt-4 max-w-2xl rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"><ul className="list-disc pl-5">{errors.map(error => <li key={error}>{error}</li>)}</ul></div>}
                    </div> : <div className="w-full" data-rotate-editor>
                        <RotateToolbar
                            selectedCount={selectedPages.length}
                            totalPages={pageCount}
                            allSelected={pageCount > 0 && selectedPages.length === pageCount}
                            onRotateLeft={() => rotateTarget(-90)}
                            onRotateRight={() => rotateTarget(90)}
                            onRotateHalfTurn={() => rotateTarget(180)}
                            onSelectAll={selectAll}
                            onClearSelection={clearSelection}
                            canUndo={undoStack.length > 0}
                            canRedo={redoStack.length > 0}
                            onUndo={undo}
                            onRedo={redo}
                            zoomLevel={zoomLevel}
                            onZoomOut={() => setZoomLevel(level => Math.max(0, level - 1))}
                            onZoomIn={() => setZoomLevel(level => Math.min(maxRotateZoom, level + 1))}
                            disabled={busy}
                        />
                        <RotatePagesView
                            file={upload.data.file}
                            pageCount={inspection.pageCount}
                            rotations={rotations}
                            selectedPages={selectedPages}
                            zoomLevel={zoomLevel}
                            disabled={busy}
                            onSelect={togglePage}
                        />
                        <div className="mt-6 flex flex-col items-center gap-3">
                            <button type="submit" form="rotate-form" disabled={!canSubmit} className="flex min-h-11 w-full items-center justify-center rounded-full bg-brand-secondary px-5 font-semibold text-white transition-colors hover:bg-brand-primary disabled:cursor-not-allowed disabled:opacity-40 sm:hidden">{submitLabel}</button>
                        </div>
                        {errors.length > 0 && <div role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"><ul className="list-disc space-y-1 pl-5">{errors.map(error => <li key={error}>{error}</li>)}</ul></div>}
                    </div>}
            </PdfPreviewProvider>
            </>}
        </ToolWorkbench>
        <FloatingInterstitial placement="tool-interstitial" config={ads} visible={interstitialVisible}/>
    </AppLayout>;
}
