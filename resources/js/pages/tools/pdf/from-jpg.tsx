import {FormEvent, useEffect, useRef, useState, type MouseEvent} from 'react';
import {useForm} from '@inertiajs/react';
import {ArrowDownUp, ChevronDown, Download, Plus, Trash2} from 'lucide-react';
import {FloatingInterstitial} from '@/components/ads/floating-interstitial';
import {FileResult} from '@/components/tools/file-result';
import {FileWorkflowActions} from '@/components/tools/file-workflow-actions';
import {FileWorkflowHandoff} from '@/components/tools/file-workflow-handoff';
import {JpgDropzone} from '@/components/tools/pdf/jpg-dropzone';
import {JpgImageGrid, type JpgGridItem} from '@/components/tools/pdf/jpg-image-grid';
import {ToolFaq, ToolHowTo, ToolLimits, ToolSupportingShell, ToolUses, ToolWhatItDoes} from '@/components/tools/tool-supporting-content';
import {ToolProgressDialog, type ToolProgressResult} from '@/components/tools/tool-progress-dialog';
import {ToolField, ToolOptionCards, ToolSettingsSection, ToolSummaryLine} from '@/components/tools/tool-settings';
import {ToolGrid} from '@/components/tools/tool-grid';
import {ToolToolbarButton, ToolToolbarStat} from '@/components/tools/tool-toolbar';
import {ToolWorkbench} from '@/components/tools/tool-workbench';
import {NativeSelect} from '@/components/ui/select';
import {Popover, PopoverContent, PopoverTrigger} from '@/components/ui/popover';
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
    const [sortOpen, setSortOpen] = useState(false);
    const [addMenuOpen, setAddMenuOpen] = useState(false);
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
    useEffect(() => { if (flash?.jpgToPdfResult) setResult(flash.jpgToPdfResult); }, [flash?.jpgToPdfResult]);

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
    };
    const moveFiles = (from: number, to: number) => { if (from === to || from < 0 || to < 0) return; const next = [...files]; const [item] = next.splice(from, 1); next.splice(to, 0, item); upload.setData('files', next); };
    const moveImages = (from: number, to: number) => { if (!inspection || from === to || from < 0 || to < 0) return; const images = [...inspection.images]; const [item] = images.splice(from, 1); images.splice(to, 0, item); setInspection({...inspection, images}); process.setData('order', images.map(image => image.id)); };
    const inspect = (event: FormEvent) => { event.preventDefault(); clearErrors(); setProgressOpen(true); setStage('uploading'); track('tool_started', {tool: 'jpg_to_pdf', image_count: String(files.length)}); upload.post('/pdf/from-jpg/inspect', {forceFormData: true, preserveScroll: true, onStart: () => setStage('uploading'), onSuccess: () => setProgressOpen(false), onError: value => { setErrors(Array.from(new Set(Object.values(value).filter((item): item is string => typeof item === 'string')))); track('tool_failed', {tool: 'jpg_to_pdf'}); }, onFinish: () => setStage('idle')}); };
    const convert = (event: FormEvent) => { event.preventDefault(); clearErrors(); setProgressOpen(true); setStage('processing'); process.post('/pdf/from-jpg/process', {preserveScroll: true, onStart: () => setStage('processing'), onSuccess: page => { const value = (page.props.flash as {jpgToPdfResult?: JpgToPdfResult})?.jpgToPdfResult; if (value) { setResult(value); track('tool_completed', {tool: 'jpg_to_pdf', image_count: String(value.pageCount), page_size: process.data.page_size, orientation: process.data.page_size === 'fit' ? 'auto' : process.data.orientation}); } }, onError: value => { setErrors(Array.from(new Set(Object.values(value).filter((item): item is string => typeof item === 'string')))); track('tool_failed', {tool: 'jpg_to_pdf'}); }, onFinish: () => setStage('idle')}); };
    const reset = () => { upload.reset(); process.reset(); upload.clearErrors(); process.clearErrors(); setInspection(null); setResult(null); setErrors([]); setStage('idle'); setProgressOpen(false); };
    const download = (event: MouseEvent<HTMLAnchorElement>) => { event.preventDefault(); track('download_started', {tool: 'jpg_to_pdf'}); if (result) { const link = document.createElement('a'); link.href = result.downloadUrl; link.rel = 'noopener'; document.body.appendChild(link); link.click(); link.remove(); } setProgressOpen(false); };
    const openPicker = () => fileInput.current?.click();
    const clearFiles = () => { clearErrors(); reset(); };
    const submit = (event: FormEvent) => inspection ? convert(event) : inspect(event);
    const applySort = (value: SortValue) => {
        clearErrors();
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
    const submitLabel = upload.processing ? 'Uploading images…' : process.processing ? 'Creating PDF…' : 'Create PDF';
    const submitButton = <button type="submit" form="from-jpg-form" disabled={!canSubmit} className="inline-flex min-h-10 items-center justify-center rounded-full bg-brand-secondary px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:cursor-not-allowed disabled:opacity-40 sm:px-5">{submitLabel}</button>;
    const dialogResult: ToolProgressResult | null = result ? {
        filename: 'images-to-pdf.pdf',
        size: result.fileSize,
        metrics: [{label: 'Pages', value: String(result.pageCount)}],
        downloadUrl: result.downloadUrl,
        downloadLabel: 'Download images-to-pdf.pdf',
        expiresAt: result.expiresAt,
    } : null;
    const progressSummary = inspection ? `${inspection.images.length} images · ${formatFileSize(inspection.totalSize)}` : `${files.length} images · ${formatFileSize(total)}`;
    const interstitialVisible = itemCount > 0 && !result && stage === 'idle' && !process.processing && !upload.processing;

    return <AppLayout showHeader={false}><SeoHead seo={seo}/>
        <FileWorkflowHandoff route="/pdf/from-jpg" acceptedFormats={['jpg']} acceptedTargets={['pdf']} toolId={toolId} onClaim={file => addFiles([file])}/>
        <input ref={fileInput} type="file" accept="image/jpeg,.jpg,.jpeg" multiple className="sr-only" tabIndex={-1} aria-hidden="true" onChange={event => { const incoming = Array.from(event.target.files ?? []); event.target.value = ''; addFiles(incoming); }}/>

        <ToolWorkbench
            title={tool.name}
            description="Arrange JPG images in your preferred order and combine them into one PDF."
            ads={ads}
            actions={result ? undefined : submitButton}
            toolbar={result ? undefined : <>
                <div className="inline-flex h-9 shrink-0 items-center overflow-hidden rounded-lg border bg-white">
                    <button type="button" onClick={openPicker} disabled={upload.processing || process.processing} className="inline-flex h-full items-center gap-1.5 px-3 text-sm font-semibold text-slate-900 transition-colors hover:text-brand-secondary focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-brand-secondary disabled:cursor-not-allowed disabled:opacity-40">Add images</button>
                    <Popover open={addMenuOpen} onOpenChange={setAddMenuOpen}>
                        <PopoverTrigger asChild>
                            <button type="button" aria-label="More image options" className="grid h-full w-8 place-items-center border-l text-slate-500 transition-colors hover:text-brand-secondary focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-brand-secondary disabled:opacity-40" disabled={upload.processing || process.processing}><ChevronDown aria-hidden="true" size={15}/></button>
                        </PopoverTrigger>
                        <PopoverContent className="w-60 p-1" align="start">
                            <button type="button" onClick={() => { setAddMenuOpen(false); openPicker(); }} className="flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-sm font-medium text-slate-700 transition-colors hover:text-brand-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary"><Plus aria-hidden="true" size={15}/>From your device</button>
                            <div className="my-1 h-px bg-slate-200"/>
                            <button type="button" onClick={() => { setAddMenuOpen(false); clearFiles(); }} disabled={itemCount === 0 || upload.processing || process.processing} className="flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-sm font-medium text-red-600 transition-colors hover:text-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 disabled:cursor-not-allowed disabled:opacity-40"><Trash2 aria-hidden="true" size={15}/>Remove all images</button>
                        </PopoverContent>
                    </Popover>
                </div>
                <Popover open={sortOpen} onOpenChange={setSortOpen}>
                    <PopoverTrigger asChild>
                        <ToolToolbarButton icon={<ArrowDownUp aria-hidden="true" size={16}/>} disabled={upload.processing || process.processing || itemCount < 2} aria-haspopup="dialog" aria-expanded={sortOpen}>Sort</ToolToolbarButton>
                    </PopoverTrigger>
                    <PopoverContent className="w-56 p-1" align="start">
                        <p className="px-2 py-1.5 text-[11px] font-bold uppercase tracking-wide text-slate-400">Reorder images</p>
                        {sortOptions.map(option => <button key={option.value} type="button" onClick={() => { applySort(option.value); setSortOpen(false); }} className="flex w-full items-center justify-between gap-2 rounded-md px-2 py-2 text-left text-sm font-medium text-slate-700 transition-colors hover:text-brand-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary">{option.label}</button>)}
                    </PopoverContent>
                </Popover>
                <ToolToolbarStat>{itemCount} {itemCount === 1 ? 'image' : 'images'} · {formatFileSize(total)}</ToolToolbarStat>
            </>}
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
            showResultAd={false}
        >
            <div className="mx-auto max-w-5xl">
                {result ? <div data-tool-result tabIndex={-1} className="outline-none"><FileResult title="Your PDF is ready" icon={<Download className="mx-auto text-emerald-600" size={44}/>} filename="images-to-pdf.pdf" size={result.fileSize} metrics={[{label: 'Pages', value: String(result.pageCount)}]} downloadUrl={result.downloadUrl} downloadLabel="Download images-to-pdf.pdf" onDownload={() => track('download_started', {tool: 'jpg_to_pdf'})} note={`Files expire at ${new Date(result.expiresAt).toLocaleString()}.`} actions={<FileWorkflowActions file={null} sourceFormat={null} manifest={fileActionManifest} currentToolId={toolId} startAgainLabel="Create another PDF" onStartAgain={reset}/>}/></div>
                    : <form id="from-jpg-form" onSubmit={submit}>
                        {!inspection ? <>
                            {files.length === 0 ? <div data-tool-upload tabIndex={-1} className="mx-auto max-w-2xl outline-none">
                                <JpgDropzone onFiles={addFiles} disabled={upload.processing}/>
                                <p className="mt-3 text-center text-xs text-slate-500">JPG or JPEG · up to {limits.maxImages} images · {formatFileSize(limits.maxFileSizeBytes)} each</p>
                            </div> : <div data-tool-upload tabIndex={-1} className="outline-none">
                                <p className="text-center text-sm text-slate-600">Press and move your images to set the page order.</p>
                                <div className="mt-6"><JpgImageGrid items={localItems} disabled={upload.processing} onMove={moveFiles} onRemove={index => { clearErrors(); upload.setData('files', files.filter((_, position) => position !== index)); }} onAdd={openPicker} addLabel="Add more images"/></div>
                                <p className="mt-4 text-center text-xs text-slate-500">JPG or JPEG · {files.length}/{limits.maxImages} images · {formatFileSize(total)}</p>
                            </div>}
                        </> : <div data-tool-upload tabIndex={-1} className="space-y-4 outline-none">
                            <div className="rounded-xl border bg-white p-4 shadow-sm sm:p-5">
                                <p className="font-semibold">{inspection.images.length} {inspection.images.length === 1 ? 'image' : 'images'} ready</p>
                                <p className="mt-1 text-sm text-slate-500">{formatFileSize(inspection.totalSize)} · drag the cards or use the arrows to set the page order.</p>
                                <div className="mt-4"><JpgImageGrid items={inspectedItems} disabled={process.processing} onMove={moveImages}/></div>
                            </div>
                            <ToolSettingsSection title="Page size" description="Choose how each image sits on its PDF page.">
                                <ToolOptionCards label="Page size" name="page-size" value={process.data.page_size} onChange={value => process.setData('page_size', value as PageSize)} options={[{value: 'fit', label: 'Fit to image'}, {value: 'a4', label: 'A4'}, {value: 'letter', label: 'Letter'}]} disabled={process.processing}/>
                            </ToolSettingsSection>
                            {process.data.page_size !== 'fit' && <ToolSettingsSection title="Orientation" description="Auto follows the image orientation.">
                                <ToolField label="Orientation" htmlFor="orientation">
                                    <NativeSelect id="orientation" value={process.data.orientation} onChange={event => process.setData('orientation', event.target.value as Orientation)}>
                                        <option value="auto">Auto</option><option value="portrait">Portrait</option><option value="landscape">Landscape</option>
                                    </NativeSelect>
                                </ToolField>
                            </ToolSettingsSection>}
                            <ToolSummaryLine>{inspection.images.length} images → {inspection.images.length} pages</ToolSummaryLine>
                            <button type="submit" disabled={!canSubmit} className="flex min-h-11 w-full items-center justify-center rounded-full bg-brand-secondary px-5 font-semibold text-white transition-colors hover:bg-brand-primary disabled:cursor-not-allowed disabled:opacity-40 sm:hidden">{submitLabel}</button>
                        </div>}
                        {!inspection && files.length > 0 && <div className="mt-6 flex justify-center"><button type="submit" disabled={!canSubmit} className="inline-flex min-h-11 items-center justify-center rounded-full border bg-white px-5 font-semibold text-brand-ink transition-colors hover:bg-brand-soft disabled:cursor-not-allowed disabled:opacity-40">Continue</button></div>}
                        {errors.length > 0 && <div role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"><ul className="list-disc pl-5">{errors.map(error => <li key={error}>{error}</li>)}</ul></div>}
                    </form>}
            </div>
        </ToolWorkbench>

        <ToolProgressDialog
            open={progressOpen}
            label={inspection ? 'Creating PDF' : 'Uploading and inspecting images'}
            steps={[{title: 'Uploading images'}, {title: inspection ? 'Creating PDF' : 'Inspecting images'}, {title: 'Ready to download'}]}
            stage={stage}
            progress={upload.progress?.percentage ?? null}
            summary={progressSummary}
            result={dialogResult}
            errors={errors}
            ttlMinutes={limits.ttlMinutes}
            onClose={() => setProgressOpen(false)}
            onDownload={download}
            readyTitle="Your PDF is ready"
            errorTitle="The PDF was not created"
        />
        <FloatingInterstitial placement="tool-interstitial" config={ads} visible={interstitialVisible}/>
    </AppLayout>;
}
