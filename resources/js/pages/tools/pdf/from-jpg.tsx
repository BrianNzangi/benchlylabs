import {FormEvent, useEffect, useRef, useState, type MouseEvent} from 'react';
import {router, useForm} from '@inertiajs/react';
import {Plus, RotateCcw} from '@/components/icons';
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from '@/components/ui/select';
import {FloatingInterstitial} from '@/components/ads/floating-interstitial';
import {FileDropZone} from '@/components/tools/file-drop-zone';
import {FileWorkflowActions} from '@/components/tools/file-workflow-actions';
import {FileWorkflowHandoff} from '@/components/tools/file-workflow-handoff';
import {JpgImageGrid, type JpgGridItem} from '@/components/tools/pdf/jpg-image-grid';
import {ToolFaq, ToolHowTo, ToolLimits, ToolSupportingShell, ToolUses, ToolWhatItDoes} from '@/components/tools/tool-supporting-content';
import {ToolProgressPanel, type ToolProgressResult} from '@/components/tools/tool-progress-panel';
import {ToolOptionCards, ToolSelectField, ToolSummaryLine} from '@/components/tools/tool-settings';
import {ToolGrid} from '@/components/tools/tool-grid';
import {ToolSidebar, ToolSidebarFileSummary, ToolSidebarPrimaryButton, ToolSidebarSecondaryButton, ToolSidebarSection} from '@/components/tools/tool-sidebar';
import {ToolWorkbench} from '@/components/tools/tool-workbench';
import {ToolWorkspaceHeader} from '@/components/tools/tool-workspace-header';
import {SeoHead} from '@/components/seo-head';
import {AppLayout} from '@/layouts/app-layout';
import {formatFileSize} from '@/lib/format-file-size';
import {track} from '@/lib/analytics';
import type {FileActionManifest} from '@/lib/file-router';
import type {AdConfig, JpgToPdfInspection, JpgToPdfLimits, JpgToPdfResult, Seo, Tool} from '@/types';

type Props = {tool: Tool; relatedTools: Tool[]; seo: Seo; ads: AdConfig; limits: JpgToPdfLimits; fileActionManifest: FileActionManifest; flash?: {jpgToPdfInspection?: JpgToPdfInspection | null; jpgToPdfResult?: JpgToPdfResult | null}};
type PageSize = 'fit' | 'a4' | 'letter';
type Orientation = 'auto' | 'portrait' | 'landscape';
type SortValue = 'name-asc' | 'name-desc' | 'size-asc' | 'size-desc';
const toolId = 'jpg-to-pdf';
const sortOptions: {value: SortValue; label: string}[] = [
    {value: 'name-asc', label: 'Name (A–Z)'},
    {value: 'name-desc', label: 'Name (Z–A)'},
    {value: 'size-asc', label: 'Size (smallest first)'},
    {value: 'size-desc', label: 'Size (largest first)'},
];

export default function FromJpg({tool, relatedTools, seo, ads, limits, fileActionManifest, flash}: Props) {
    const upload = useForm<{files: File[]}>({files: []});
    const process = useForm<{operation: string; capability: string; order: string[]; page_size: PageSize; orientation: Orientation}>({operation: '', capability: '', order: [], page_size: 'fit', orientation: 'auto'});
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
    useEffect(() => { if (flash?.jpgToPdfInspection) { const value = flash.jpgToPdfInspection; setInspection(value); process.setData({operation: value.operation, capability: value.capability, order: value.images.map(image => image.id), page_size: 'fit', orientation: 'auto'}); } }, [flash?.jpgToPdfInspection]);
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
    const reset = () => { upload.reset(); process.reset(); upload.clearErrors(); process.clearErrors(); setInspection(null); setResult(null); setErrors([]); setStage('idle'); setProgressOpen(false); setSortMode(''); };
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
        filename: 'images-to-pdf.pdf',
        size: result.fileSize,
        metrics: [{label: 'Pages', value: String(result.pageCount)}],
        downloadUrl: result.downloadUrl,
        downloadLabel: 'Download images-to-pdf.pdf',
        expiresAt: result.expiresAt,
    } : null;
    const progressSummary = inspection ? `${inspection.images.length} images · ${formatFileSize(inspection.totalSize)}` : `${files.length} images · ${formatFileSize(total)}`;
    const interstitialVisible = itemCount > 0 && !result && stage === 'idle' && !process.processing && !upload.processing;
    const sidebar = <ToolSidebar
        title={tool.name}
        description="Arrange JPG images in your preferred order and combine them into one PDF."
        icon={tool.icon}
        footer={<>Files are deleted automatically after {limits.ttlMinutes} minutes.</>}
        settingsDisabled={upload.processing || process.processing || Boolean(result)}
        actions={<>
            {itemCount === 0
                ? <>
                    <ToolSidebarPrimaryButton type="button" onClick={openPicker} disabled={upload.processing}>Add JPG images</ToolSidebarPrimaryButton>
                    <p className="text-xs leading-5 text-slate-500">Add one or more JPG images to start. You can also drop them into the workspace.</p>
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
        <FileWorkflowHandoff route="/pdf/from-jpg" acceptedFormats={['jpg']} acceptedTargets={['pdf']} toolId={toolId} onClaim={file => addFiles([file])}/>
        <input ref={fileInput} type="file" accept="image/jpeg,.jpg,.jpeg" multiple className="sr-only" tabIndex={-1} aria-hidden="true" onChange={event => { const incoming = Array.from(event.target.files ?? []); event.target.value = ''; addFiles(incoming); }}/>

        <ToolWorkbench
            title={tool.name}
            description="Arrange JPG images in your preferred order and combine them into one PDF."
            ads={ads}
            feedbackToolId={toolId}
            workspaceHeader={workspaceHeader}
            sidebar={sidebar}
            formId="from-jpg-form"
            onSubmit={submit}
            privacyTtlMinutes={limits.ttlMinutes}
            supporting={<ToolSupportingShell>
                <ToolHowTo title="How to combine images into a PDF" steps={['Add one or more JPG images.', 'Drag the cards or use Sort to set the page order.', 'Choose the page size and orientation after inspection.', 'Create the PDF and download it.']}>
                    <p className="mt-3 text-md leading-6 text-slate-500">Press and move your images to set the page order. The first card becomes the first page.</p>
                </ToolHowTo>
                <ToolWhatItDoes title="Order and page size" items={['Every image becomes one page in the PDF.', 'Fit to image keeps the original proportions without adding margins.', 'A4 and Letter place the image on a standard page; orientation controls the page shape.', 'JPEG data is passed through, so images are not recompressed.']}/>
                <ToolLimits items={[{label: 'Format', value: 'JPG or JPEG'}, {label: 'Images', value: `Up to ${limits.maxImages}`}, {label: 'Per image', value: `Up to ${formatFileSize(limits.maxFileSizeBytes)}`}, {label: 'Combined', value: `Up to ${formatFileSize(limits.maxOperationSizeBytes)}`}, {label: 'Files deleted', value: `After ${limits.ttlMinutes} minutes`}]}/>
                <ToolUses uses={['Scanned receipts', 'Photo packs', 'Paperwork photos', 'Portfolio pages', 'Application documents']}/>
                <ToolFaq faqs={[
                    {question: 'Can I use PNG images?', answer: 'This tool accepts JPG and JPEG only. Convert PNG files to JPG before adding them.'},
                    {question: 'What happens with mixed image sizes?', answer: 'Each page is created from its own image. Fit to image preserves the original proportions; A4 and Letter standardise the page size.'},
                    {question: 'Is EXIF rotation applied?', answer: 'Image dimensions are read from the file. Photos that rely on EXIF orientation may need to be rotated in your gallery before conversion.'},
                    {question: 'When are my files deleted?', answer: `Uploaded images and the PDF are removed from private temporary storage after ${limits.ttlMinutes} minutes.`},
                ]}/>
            </ToolSupportingShell>}
            related={relatedTools.length > 0 ? <>
                <h2 className="text-2xl font-bold">Related tools</h2>
                <div className="mt-5"><ToolGrid tools={relatedTools}/></div>
            </> : undefined}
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
                onDownload={download}
                actions={<FileWorkflowActions file={null} sourceFormat={null} manifest={fileActionManifest} currentToolId={toolId} layout="stacked" startAgainLabel="Create another PDF" onStartAgain={() => { reset(); openPicker(); }}/>}
                readyTitle="Your PDF is ready"
                errorTitle="The PDF was not created"
            />
            ) : <>
                        {!inspection ? <>
                            {files.length === 0 ? <div data-tool-upload tabIndex={-1} className="mx-auto max-w-3xl outline-none">
                                <FileDropZone variant="hero" onFiles={addFiles} accept="image/jpeg,.jpg,.jpeg" multiple disabled={upload.processing} aria-label="Upload JPG images"/>
                                <p className="mt-3 text-center text-xs text-slate-500">JPG or JPEG · up to {limits.maxImages} images · {formatFileSize(limits.maxFileSizeBytes)} each</p>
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
