import {FormEvent, useEffect, useRef, useState, type MouseEvent} from 'react';
import {router, useForm} from '@inertiajs/react';
import {Info, Plus, RotateCcw} from '@/components/icons';
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from '@/components/ui/select';
import {FloatingInterstitial} from '@/components/ads/floating-interstitial';
import {FileDropZone, type FileDropNote} from '@/components/tools/file-drop-zone';
import {FileWorkflowHandoff} from '@/components/tools/file-workflow-handoff';
import {JpgImageGrid, type JpgGridItem} from '@/components/tools/pdf/jpg-image-grid';
import {OutputFileNameField} from '@/components/tools/pdf/output-file-name-field';
import {ToolProgressPanel, type ToolProgressResult} from '@/components/tools/tool-progress-panel';
import {ToolOptionCards, ToolSelectField, ToolSummaryLine} from '@/components/tools/tool-settings';
import {ToolSidebar, ToolSidebarFileSummary, ToolSidebarPrimaryButton, ToolSidebarSecondaryButton, ToolSidebarSection} from '@/components/tools/tool-sidebar';
import {ToolResultSidebar} from '@/components/tools/tool-result-sidebar';
import {ToolWorkbench} from '@/components/tools/tool-workbench';
import {ToolWorkspaceHeader} from '@/components/tools/tool-workspace-header';
import {SeoHead} from '@/components/seo-head';
import {AppLayout} from '@/layouts/app-layout';
import {formatFileSize} from '@/lib/format-file-size';
import {fileStem} from '@/lib/file-name';
import {useToolPersistence} from '@/lib/tool-persistence';
import {track} from '@/lib/analytics';
import type {FileActionManifest} from '@/lib/file-router';
import type {AdConfig, JpgToPdfInspection, JpgToPdfLimits, JpgToPdfResult, Seo, Tool} from '@/types';

type Props = {tool: Tool; relatedTools: Tool[]; seo: Seo; ads: AdConfig; limits: JpgToPdfLimits; fileActionManifest: FileActionManifest; flash?: {jpgToPdfInspection?: JpgToPdfInspection | null; jpgToPdfResult?: JpgToPdfResult | null}};
type PageSize = 'fit' | 'a4' | 'letter';
type Orientation = 'auto' | 'portrait' | 'landscape';
type SortValue = 'name-asc' | 'name-desc' | 'size-asc' | 'size-desc';
type JpgProcess = {operation: string; capability: string; order: string[]; page_size: PageSize; orientation: Orientation; output_name: string};
const toolId = 'jpg-to-pdf';
const sortOptions: {value: SortValue; label: string}[] = [
    {value: 'name-asc', label: 'Name (A–Z)'},
    {value: 'name-desc', label: 'Name (Z–A)'},
    {value: 'size-asc', label: 'Size (smallest first)'},
    {value: 'size-desc', label: 'Size (largest first)'},
];
const sizeMb = (bytes: number) => `${Math.round(bytes / (1024 * 1024))} MB`;

function durationLabel(minutes: number): string {
    if (minutes % 60 === 0) {
        const hours = minutes / 60;

        return `${hours} ${hours === 1 ? 'hour' : 'hours'}`;
    }

    return `${minutes} ${minutes === 1 ? 'minute' : 'minutes'}`;
}

function JpgLimitsInfo({limits}: {limits: JpgToPdfLimits}) {
    return <span className="group relative inline-flex items-center">
        <span
            tabIndex={0}
            aria-label="View image limits"
            aria-describedby="from-jpg-limits-tooltip"
            className="inline-flex items-center gap-1.5 rounded-full text-xs font-medium text-slate-500 transition-colors hover:text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary"
        >
            <Info aria-hidden="true" size={15} className="shrink-0 text-brand-secondary"/>
            Limits
        </span>
        <span id="from-jpg-limits-tooltip" role="tooltip" className="pointer-events-none invisible absolute bottom-full left-1/2 z-30 mb-2 w-64 -translate-x-1/2 rounded-xl border bg-white p-3 text-left text-xs font-medium normal-case text-slate-600 opacity-0 shadow-lg transition-opacity group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
            <span className="block font-semibold text-brand-heading">Image limits</span>
            <span className="mt-1.5 block space-y-1">
                <span className="block"><strong className="font-semibold text-slate-700">Images:</strong> Max {limits.maxImages} per task</span>
                <span className="block"><strong className="font-semibold text-slate-700">Size:</strong> Max {sizeMb(limits.maxFileSizeBytes)} per image ({sizeMb(limits.maxOperationSizeBytes)} total)</span>
            </span>
        </span>
    </span>;
}

export default function FromJpg({tool, relatedTools, seo, ads, limits, fileActionManifest, flash}: Props) {
    const upload = useForm<{files: File[]}>({files: []});
    const process = useForm<JpgProcess>({operation: '', capability: '', order: [], page_size: 'fit', orientation: 'auto', output_name: ''});
    const [inspection, setInspection] = useState<JpgToPdfInspection | null>(flash?.jpgToPdfInspection ?? null);
    const [result, setResult] = useState<JpgToPdfResult | null>(flash?.jpgToPdfResult ?? null);
    const [errors, setErrors] = useState<string[]>([]);
    const [stage, setStage] = useState<'idle' | 'uploading' | 'processing'>('idle');
    const [progressOpen, setProgressOpen] = useState(false);
    const [sortMode, setSortMode] = useState<SortValue | ''>('');
    const fileInput = useRef<HTMLInputElement>(null);
    const objectUrls = useRef(new Map<File, string>());
    const files = upload.data.files;
    const total = inspection?.totalSize ?? files.reduce((sum, file) => sum + file.size, 0);
    const [previews, setPreviews] = useState<Record<string, string>>({});
    const previewKey = (file: File) => `${file.name}-${file.size}-${file.lastModified}`;

    useToolPersistence<{files: File[]; process: JpgProcess; inspection: JpgToPdfInspection | null; result: JpgToPdfResult | null; sortMode: SortValue | ''}>({
        storageKey: 'tool:from-jpg',
        ttlMinutes: limits.ttlMinutes,
        expiresAt: inspection?.expiresAt ?? result?.expiresAt ?? null,
        snapshot: files.length > 0 || inspection || result ? {files, process: process.data, inspection, result, sortMode} : null,
        restore: snapshot => {
            upload.setData('files', snapshot.files);
            process.setData(snapshot.process);
            setInspection(snapshot.inspection);
            setResult(snapshot.result);
            setSortMode(snapshot.sortMode);
            setProgressOpen(Boolean(snapshot.result));
        },
    });

    useEffect(() => {
        const next: Record<string, string> = {};
        const live = new Set(files);
        objectUrls.current.forEach((url, file) => {
            if (!live.has(file)) {
                URL.revokeObjectURL(url);
                objectUrls.current.delete(file);
            }
        });
        files.forEach(file => {
            let url = objectUrls.current.get(file);
            if (!url) {
                url = URL.createObjectURL(file);
                objectUrls.current.set(file, url);
            }
            next[previewKey(file)] = url;
        });
        setPreviews(next);
    }, [files]);
    useEffect(() => () => {
        objectUrls.current.forEach(url => URL.revokeObjectURL(url));
        objectUrls.current.clear();
    }, []);
    useEffect(() => track('tool_viewed', {tool: 'jpg_to_pdf'}), []);
    useEffect(() => { const value = flash?.jpgToPdfInspection; if (value) { setInspection(value); process.setData(data => ({...data, operation: value.operation, capability: value.capability, order: value.images.map(image => image.id), page_size: 'fit', orientation: 'auto', output_name: data.output_name || fileStem(value.images[0]?.name, 'images')})); } }, [flash?.jpgToPdfInspection]);
    useEffect(() => { const value = flash?.jpgToPdfResult; if (value) { setResult(value); setProgressOpen(true); } }, [flash?.jpgToPdfResult]);

    const clearErrors = () => { setErrors([]); upload.clearErrors(); process.clearErrors(); };
    const addFiles = (incoming: File[]) => {
        clearErrors();
        setResult(null);
        const invalid = incoming.find(file => file.type !== 'image/jpeg' || !/^.+\.jpe?g$/i.test(file.name));
        if (invalid) return setErrors(['Please choose JPG or JPEG files only.']);
        if (incoming.some(file => file.size > limits.maxFileSizeBytes)) return setErrors([`Each JPG must be ${formatFileSize(limits.maxFileSizeBytes)} or smaller.`]);
        const next = [...files, ...incoming];
        if (next.length > limits.maxImages) return setErrors([`You can convert up to ${limits.maxImages} images at once.`]);
        if (next.reduce((sum, file) => sum + file.size, 0) > limits.maxOperationSizeBytes) return setErrors([`The combined size must not exceed ${formatFileSize(limits.maxOperationSizeBytes)}.`]);
        upload.setData('files', next);
        setSortMode('');
    };
    const moveFiles = (from: number, to: number) => { if (from === to || from < 0 || to < 0) return; const next = [...files]; const [item] = next.splice(from, 1); next.splice(to, 0, item); upload.setData('files', next); setSortMode(''); };
    const moveImages = (from: number, to: number) => { if (!inspection || from === to || from < 0 || to < 0) return; const images = [...inspection.images]; const [item] = images.splice(from, 1); images.splice(to, 0, item); setInspection({...inspection, images}); process.setData('order', images.map(image => image.id)); setSortMode(''); };
    const inspect = (event: FormEvent) => { event.preventDefault(); clearErrors(); setProgressOpen(true); setStage('uploading'); track('tool_started', {tool: 'jpg_to_pdf', image_count: String(files.length)}); upload.post('/pdf/from-jpg/inspect', {forceFormData: true, preserveScroll: true, onStart: () => setStage('uploading'), onSuccess: () => setProgressOpen(false), onError: value => { setErrors(Array.from(new Set(Object.values(value).filter((item): item is string => typeof item === 'string')))); track('tool_failed', {tool: 'jpg_to_pdf'}); }, onFinish: () => setStage('idle')}); };
    const convert = (event: FormEvent) => { event.preventDefault(); clearErrors(); setProgressOpen(true); setStage('processing'); process.post('/pdf/from-jpg/process', {preserveScroll: true, onStart: () => setStage('processing'), onSuccess: page => { const value = (page.props.flash as {jpgToPdfResult?: JpgToPdfResult})?.jpgToPdfResult; if (value) { setResult(value); track('tool_completed', {tool: 'jpg_to_pdf', image_count: String(value.pageCount), page_size: process.data.page_size, orientation: process.data.page_size === 'fit' ? 'auto' : process.data.orientation}); } }, onError: value => { setErrors(Array.from(new Set(Object.values(value).filter((item): item is string => typeof item === 'string')))); track('tool_failed', {tool: 'jpg_to_pdf'}); }, onFinish: () => setStage('idle')}); };
    const reset = () => { upload.reset(); upload.setData('files', []); process.reset(); process.setData({operation: '', capability: '', order: [], page_size: 'fit', orientation: 'auto', output_name: ''}); upload.clearErrors(); process.clearErrors(); setInspection(null); setResult(null); setErrors([]); setStage('idle'); setProgressOpen(false); setSortMode(''); };
    const closeDialog = () => { if (upload.processing || process.processing) { router.cancelAll(); setProgressOpen(false); setStage('idle'); return; } if (result) { reset(); return; } setProgressOpen(false); };
    const download = (event: MouseEvent<HTMLAnchorElement>) => { event.preventDefault(); track('download_started', {tool: 'jpg_to_pdf'}); if (result) { const link = document.createElement('a'); link.href = result.downloadUrl; link.rel = 'noopener'; document.body.appendChild(link); link.click(); link.remove(); } };
    const openPicker = () => fileInput.current?.click();
    const submit = (event: FormEvent) => inspection ? convert(event) : inspect(event);
    const applySort = (value: SortValue) => {
        clearErrors();
        setSortMode(value);
        const compare = (first: {name: string; fileSize: number}, second: {name: string; fileSize: number}) => {
            if (value === 'name-asc') return first.name.localeCompare(second.name, undefined, {numeric: true, sensitivity: 'base'});
            if (value === 'name-desc') return second.name.localeCompare(first.name, undefined, {numeric: true, sensitivity: 'base'});
            if (value === 'size-asc') return first.fileSize - second.fileSize;

            return second.fileSize - first.fileSize;
        };

        if (inspection) {
            const images = [...inspection.images].sort(compare);
            setInspection({...inspection, images});
            process.setData('order', images.map(image => image.id));

            return;
        }

        upload.setData('files', [...files].sort((first, second) => compare({name: first.name, fileSize: first.size}, {name: second.name, fileSize: second.size})));
    };

    const localItems: JpgGridItem[] = files.map((file, index) => ({id: `${file.name}-${file.size}-${file.lastModified}-${index}`, name: file.name, fileSize: file.size, previewUrl: previews[previewKey(file)]}));
    const localByKey = new Map(files.map(file => [`${file.name}|${file.size}`, file]));
    const inspectedItems: JpgGridItem[] = inspection ? inspection.images.map(image => {
        const local = localByKey.get(`${image.name}|${image.fileSize}`);

        return {id: image.id, name: image.name, fileSize: image.fileSize, width: image.width, height: image.height, previewUrl: local ? objectUrls.current.get(local) ?? null : null};
    }) : [];
    const itemCount = inspection ? inspection.images.length : files.length;
    const canSubmit = !process.processing && !upload.processing && itemCount > 0;
    const submitLabel = upload.processing ? 'Uploading images…' : process.processing ? 'Creating PDF…' : inspection ? 'Create PDF' : 'Continue';
    const submitButton = <button type="submit" form="from-jpg-form" disabled={!canSubmit} className="inline-flex min-h-10 items-center justify-center rounded-full bg-brand-secondary px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:cursor-not-allowed disabled:opacity-40 sm:px-5">{submitLabel}</button>;
    const dialogResult: ToolProgressResult | null = result ? {
        summary: `${result.pageCount} ${result.pageCount === 1 ? 'page' : 'pages'} · ${formatFileSize(result.fileSize)}`,
        filename: result.filename,
        size: result.fileSize,
        metrics: [{label: 'Pages', value: String(result.pageCount)}],
        downloadUrl: result.downloadUrl,
        downloadLabel: `Download ${result.filename}`,
        expiresAt: result.expiresAt,
    } : null;
    const progressSummary = inspection ? `${inspection.images.length} images · ${formatFileSize(inspection.totalSize)}` : `${files.length} images · ${formatFileSize(total)}`;
    const interstitialVisible = itemCount > 0 && !result && stage === 'idle' && !process.processing && !upload.processing;
    const uploadNotes: FileDropNote[] = [
        {content: 'JPG, JPEG'},
        {content: <>Up to {limits.maxImages} images ({sizeMb(limits.maxFileSizeBytes)} each)</>},
        {content: <>Files auto-delete after {durationLabel(limits.ttlMinutes)}</>},
    ];
    const sidebar = result && dialogResult ? <ToolResultSidebar
        tool={tool}
        toolId={toolId}
        result={dialogResult}
        relatedTools={relatedTools}
        ttlMinutes={limits.ttlMinutes}
        onDownload={download}
        onKeepEditing={() => { setProgressOpen(false); setResult(null); }}
        onNewTask={reset}
        onDeleteFiles={reset}
    /> : <ToolSidebar
        title={tool.name}
        description="Arrange JPG images in your preferred order and combine them into one PDF."
        empty={itemCount === 0}
        emptyTitle="Add JPG images to start"
        emptyDescription="JPG to PDF works on JPG and JPEG images. Your settings appear here once a file is in."
        icon={tool.icon}
        iconUrl={tool.iconUrl}
        iconBackground={tool.iconBackground}
        settingsDisabled={upload.processing || process.processing || Boolean(result)}
        actions={<>
            {itemCount === 0
                ? <>
                    <ToolSidebarPrimaryButton type="button" onClick={openPicker} disabled={upload.processing}>Add JPG images</ToolSidebarPrimaryButton>
                    
                </>
                : <>
                    <ToolSidebarPrimaryButton type="submit" disabled={!canSubmit || Boolean(result)}>{submitLabel}</ToolSidebarPrimaryButton>
                    <ToolSidebarSecondaryButton type="button" onClick={openPicker} disabled={upload.processing || process.processing || Boolean(result)}><Plus aria-hidden="true" size={15}/>Add images</ToolSidebarSecondaryButton>
                    <ToolSidebarSecondaryButton type="button" onClick={reset} disabled={upload.processing || process.processing}><RotateCcw aria-hidden="true" size={15}/>New task</ToolSidebarSecondaryButton>
                    <ToolSidebarFileSummary filename={`${itemCount} ${itemCount === 1 ? 'image' : 'images'} · ${formatFileSize(total)}`}>Drag the cards in the workspace to change the page order.</ToolSidebarFileSummary>
                </>}
        </>}
    >
        {itemCount > 0 && <>
            <ToolSidebarSection title="File order" description="Sort all images at once or drag cards manually.">
                <Select value={sortMode} onValueChange={value => applySort(value as SortValue)} disabled={upload.processing || process.processing || itemCount < 2}>
                    <SelectTrigger aria-label="Sort images"><SelectValue placeholder="Choose an order"/></SelectTrigger>
                    <SelectContent>{sortOptions.map(option => <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>)}</SelectContent>
                </Select>
            </ToolSidebarSection>
            {inspection && <>
                <OutputFileNameField
                    id="from-jpg-output-name"
                    title="Output file name"
                    value={process.data.output_name ?? ''}
                    onChange={value => process.setData('output_name', value)}
                    extension="pdf"
                    placeholder={fileStem(inspection.images[0]?.name, 'images')}
                    help="Name the PDF that downloads."
                    disabled={process.processing}
                />
                <ToolSidebarSection title="Page size" description="Choose how each image sits on its PDF page.">
                    <ToolOptionCards label="Page size" name="page-size" value={process.data.page_size} onChange={value => process.setData('page_size', value as PageSize)} options={[{value: 'fit', label: 'Fit to image'}, {value: 'a4', label: 'A4'}, {value: 'letter', label: 'Letter'}]} columns={1} disabled={process.processing} hideLabel/>
                </ToolSidebarSection>
                {process.data.page_size !== 'fit' && <ToolSidebarSection title="Orientation" description="Auto follows the image orientation.">
                    <ToolSelectField label="Orientation" id="orientation" value={process.data.orientation} onValueChange={value => process.setData('orientation', value as Orientation)} options={[{value: 'auto', label: 'Auto'}, {value: 'portrait', label: 'Portrait'}, {value: 'landscape', label: 'Landscape'}]}/>
                </ToolSidebarSection>}
                <ToolSummaryLine>{inspection.images.length} images → {inspection.images.length} pages</ToolSummaryLine>
            </>}
        </>}
    </ToolSidebar>;
    const busy = upload.processing || process.processing;
    const workspaceHeader = <ToolWorkspaceHeader
        title={tool.name}
        icon={tool.icon}
        iconUrl={tool.iconUrl}
        iconBackground={tool.iconBackground}
        emptyTitle="Add JPG images to start"
        emptySummary="Takes JPG or JPEG · add one or more"
        hasTask={itemCount > 0}
        summary={itemCount > 0 ? `${itemCount} ${itemCount === 1 ? 'image' : 'images'} · ${formatFileSize(total)}` : undefined}
        busy={busy}
        busyLabel={submitLabel}
        detail={inspection?.images[0]?.name ?? files[0]?.name}
        progress={upload.progress?.percentage ?? null}
        onNewTask={reset}
        newTaskDisabled={busy}
        primaryAction={itemCount === 0 || result ? undefined : submitButton}
        onCancel={closeDialog}
    />;

    return <AppLayout showHeader={false} showFooter={false}><SeoHead seo={seo}/>
        <FileWorkflowHandoff route="/workspace/from-jpg" acceptedFormats={['jpg']} acceptedTargets={['pdf']} toolId={toolId} onClaim={file => addFiles([file])}/>
        <input ref={fileInput} type="file" accept="image/jpeg,.jpg,.jpeg" multiple className="sr-only" tabIndex={-1} aria-hidden="true" onChange={event => { const incoming = Array.from(event.target.files ?? []); event.target.value = ''; addFiles(incoming); }}/>

        <ToolWorkbench
            title={tool.name}
            description="Arrange JPG images in your preferred order and combine them into one PDF."
            ads={ads}
            feedbackToolId={toolId}
            workspaceHeader={result ? undefined : workspaceHeader}
            app={tool}
            sidebar={sidebar}
            hideAd={itemCount === 0}
            formId="from-jpg-form"
            onSubmit={submit}
            privacyTtlMinutes={limits.ttlMinutes}
        >
            {progressOpen ? (<ToolProgressPanel
                toolId={toolId}
                open={progressOpen}
                label={inspection ? 'Creating PDF' : 'Uploading and inspecting images'}
                steps={[{title: 'Uploading images'}, {title: inspection ? 'Creating PDF' : 'Inspecting images'}, {title: 'Ready to download'}]}
                stage={stage}
                progress={upload.progress?.percentage ?? null}
                summary={progressSummary}
                items={inspection ? inspection.images.map(image => ({name: image.name, meta: `${image.width} × ${image.height}`})) : files.map(file => ({name: file.name, meta: formatFileSize(file.size)}))}
                result={dialogResult}
                errors={errors}
                ttlMinutes={limits.ttlMinutes}
                onClose={closeDialog}
                onKeepEditing={() => { setProgressOpen(false); setResult(null); }}
                relatedTools={relatedTools}
                onDownload={download}
                readyTitle="Your PDF is ready"
                errorTitle="The PDF was not created"
            />
            ) : <>
                        {!inspection ? <>
                            {files.length === 0 ? <div data-tool-upload tabIndex={-1} className="w-full outline-none">
                                <FileDropZone variant="hero" onFiles={addFiles} accept="image/jpeg,.jpg,.jpeg" multiple disabled={upload.processing} notes={uploadNotes} notesExtra={<JpgLimitsInfo limits={limits}/>} aria-label="Upload JPG images"/>
                            </div> : <div data-tool-upload tabIndex={-1} className="outline-none">
                                <p className="text-xs text-slate-500">Press and move your images to set the page order.</p>
                                <div className="mt-3"><JpgImageGrid items={localItems} disabled={upload.processing} onMove={moveFiles} onRemove={index => { clearErrors(); upload.setData('files', files.filter((_, position) => position !== index)); setSortMode(''); }} onAdd={openPicker} addLabel="Add more images"/></div>
                                <p className="mt-3 text-xs text-slate-500">JPG or JPEG · {files.length}/{limits.maxImages} images · {formatFileSize(total)}</p>
                            </div>}
                        </> : <div data-tool-upload tabIndex={-1} className="space-y-4 outline-none">
                            <div className="rounded-xl border bg-white p-4 sm:p-5">
                                <p className="font-semibold">{inspection.images.length} {inspection.images.length === 1 ? 'image' : 'images'} ready</p>
                                <p className="mt-1 text-sm text-slate-500">{formatFileSize(inspection.totalSize)} · drag the cards or use the arrows to set the page order.</p>
                                <div className="mt-4"><JpgImageGrid items={inspectedItems} disabled={process.processing} onMove={moveImages}/></div>
                            </div>
                            <button type="submit" disabled={!canSubmit} className="flex min-h-11 w-full items-center justify-center rounded-full bg-brand-secondary px-5 font-semibold text-white transition-colors hover:bg-brand-primary disabled:cursor-not-allowed disabled:opacity-40 sm:hidden">{submitLabel}</button>
                        </div>}
                        {errors.length > 0 && <div role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"><ul className="list-disc pl-5">{errors.map(error => <li key={error}>{error}</li>)}</ul></div>}
            </>}
        </ToolWorkbench>
        <FloatingInterstitial placement="tool-interstitial" config={ads} visible={interstitialVisible}/>
    </AppLayout>;
}
