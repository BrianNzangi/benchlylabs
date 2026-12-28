import {FilePlus2, FileText, Trash2, ZoomIn} from '@/components/icons';
import {useState, type PropsWithChildren, type ReactNode} from 'react';
import {Progress, ProgressLabel, ProgressValue} from '@/components/ui/progress';
import {FileDropZone} from '@/components/tools/file-drop-zone';
import {PdfDocumentPreview} from '@/components/tools/pdf/pdf-document-preview';
import {ToolFilePreview} from '@/components/tools/tool-file-preview';
import {formatFileSize} from '@/lib/format-file-size';
import {cn} from '@/lib/utils';

export type ToolFileInspection = {
    filename: string;
    pageCount?: number | null;
    fileSize: number;
};

type Props = PropsWithChildren<{
    file: File | null;
    format: string | null;
    accept: string;
    multiple?: boolean;
    disabled?: boolean;
    inspection?: ToolFileInspection | null;
    onChoose: (files: File[]) => void;
    onReplace: (file: File) => void;
    onRemove: () => void;
    progress?: number | null;
    rotation?: number;
    overlay?: ReactNode;
    notes?: string;
    notesExtra?: ReactNode;
    showPreview?: boolean;
    showActions?: boolean;
    className?: string;
}>;

/**
 * Upload → selected file → inspected summary surface used by the single-file
 * PDF tools. The page keeps ownership of the form and request logic.
 */
export function ToolSingleFileStage({
    file,
    format,
    accept,
    multiple = false,
    disabled = false,
    inspection = null,
    onChoose,
    onReplace,
    onRemove,
    progress = null,
    rotation = 0,
    overlay,
    notes,
    notesExtra,
    showPreview = true,
    showActions = true,
    className,
    children,
}: Props) {
    const [previewOpen, setPreviewOpen] = useState(false);
    const isPdf = Boolean(file && (format === 'pdf' || file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')));

    if (!inspection) {
        return <div data-tool-upload tabIndex={-1} className={cn('w-full outline-none', className)}>
            <FileDropZone variant="hero" onFiles={onChoose} accept={accept} multiple={multiple} disabled={disabled} notes={notes?.split(' · ')} notesExtra={notesExtra} aria-label="Upload your file"/>
            {progress != null && <Progress value={progress} className="mt-4 w-full">
                <ProgressLabel>Upload progress</ProgressLabel>
                <ProgressValue/>
            </Progress>}
            {children}
        </div>;
    }

    const filename = inspection.filename ?? file?.name ?? 'Selected file';
    const pages = inspection.pageCount;
    const size = inspection.fileSize ?? file?.size ?? 0;
    const formatLabel = format?.toUpperCase() ?? 'PDF';
    const heading = pages != null ? `${pages} ${pages === 1 ? 'page' : 'pages'} ready` : 'File ready';
    const details = [
        {label: 'Format', value: formatLabel},
        {label: 'Size', value: formatFileSize(size)},
        ...(pages != null ? [{label: 'Pages', value: String(pages)}] : []),
    ];
    const meta = <>{formatLabel} · {formatFileSize(size)}{pages != null && <> · {pages} {pages === 1 ? 'page' : 'pages'}</>}{overlay && <> · {overlay}</>}</>;

    return <div data-tool-upload tabIndex={-1} className={cn('w-full space-y-4 outline-none', className)}>
        {showPreview ? <section aria-busy={progress != null} className="overflow-hidden rounded-xl border bg-white shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b px-4 py-4 sm:px-5">
                <div className="min-w-0">
                    <h2 className="truncate text-base font-bold text-brand-heading" title={filename}>{heading}</h2>
                    <p className="mt-1 truncate text-sm text-slate-500" title={filename}>{filename} · {formatLabel} · {formatFileSize(size)}</p>
                </div>
                {overlay && <span className="inline-flex max-w-full items-center rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-brand-ink">{overlay}</span>}
            </div>
            <div className="grid gap-5 p-4 sm:p-5 md:grid-cols-[minmax(180px,240px)_minmax(0,1fr)] md:items-start">
                <div className="paper-surface relative w-full max-w-[240px] overflow-hidden rounded-lg border border-slate-200 bg-white p-2 shadow-sm">
                    <ToolFilePreview file={file} format={format} rotation={rotation} className="w-full rounded-md border-0"/>
                    {isPdf && file && <button type="button" onClick={() => setPreviewOpen(true)} aria-label={`Preview ${filename}`} title={`Preview ${filename}`} className="absolute bottom-3 right-3 grid size-9 place-items-center rounded-full border bg-(--surface)/95 text-slate-600 shadow-sm transition-colors hover:border-brand-secondary hover:text-brand-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary">
                        <ZoomIn aria-hidden="true" size={16}/>
                    </button>}
                </div>
                <div className="min-w-0">
                    <dl className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                        {details.map(detail => <div key={detail.label} className="min-w-0 rounded-lg border bg-slate-50/70 px-3 py-2.5">
                            <dt className="text-[11px] font-bold uppercase tracking-wide text-slate-400">{detail.label}</dt>
                            <dd className="mt-0.5 truncate text-sm font-semibold text-brand-strong" title={detail.value}>{detail.value}</dd>
                        </div>)}
                    </dl>
                    {showActions && <div className="mt-4 flex flex-wrap items-center gap-2">
                        <label className="inline-flex min-h-9 cursor-pointer items-center justify-center gap-1.5 rounded-lg border bg-white px-3 text-xs font-semibold text-brand-ink transition-colors hover:bg-brand-soft focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-brand-secondary">
                            <FilePlus2 aria-hidden="true" size={14}/>Replace
                            <input type="file" accept={accept} disabled={disabled} className="sr-only" onChange={event => {
                                const replacement = event.target.files?.[0];
                                if (replacement) {
                                    onReplace(replacement);
                                }
                                event.currentTarget.value = '';
                            }}/>
                        </label>
                        <button type="button" onClick={onRemove} disabled={disabled} className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-semibold text-red-600 transition-colors hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 disabled:pointer-events-none disabled:opacity-40">
                            <Trash2 aria-hidden="true" size={14}/>Remove
                        </button>
                    </div>}
                    {children && <div className="mt-4">{children}</div>}
                </div>
            </div>
        </section> : <section aria-busy={progress != null} className="flex items-center gap-3 rounded-xl border bg-white px-3 py-2.5 shadow-sm">
            <div className="relative size-14 shrink-0">
                <span className="grid size-14 place-items-center rounded-lg bg-brand-soft text-brand-ink"><FileText aria-hidden="true" size={20}/></span>
                {isPdf && file && <button type="button" onClick={() => setPreviewOpen(true)} aria-label={`Preview ${filename}`} title={`Preview ${filename}`} className="absolute -bottom-1.5 -right-1.5 grid size-7 place-items-center rounded-full border bg-white text-slate-600 shadow-sm transition-colors hover:border-brand-secondary hover:text-brand-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary">
                    <ZoomIn aria-hidden="true" size={13}/>
                </button>}
            </div>
            <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-brand-strong" title={filename}>{filename}</p>
                <p className="mt-0.5 truncate text-xs text-slate-500">{meta}</p>
            </div>
            {showActions && <div className="flex shrink-0 items-center gap-1.5">
                <label className="inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-lg border bg-white px-2.5 text-xs font-semibold text-brand-ink transition-colors hover:bg-brand-soft focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-brand-secondary">
                    <FilePlus2 aria-hidden="true" size={14}/>Replace
                    <input type="file" accept={accept} disabled={disabled} className="sr-only" onChange={event => {
                        const replacement = event.target.files?.[0];
                        if (replacement) {
                            onReplace(replacement);
                        }
                        event.currentTarget.value = '';
                    }}/>
                </label>
                <button type="button" onClick={onRemove} disabled={disabled} className="inline-flex min-h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold text-red-600 transition-colors hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 disabled:pointer-events-none disabled:opacity-40">
                    <Trash2 aria-hidden="true" size={14}/>Remove
                </button>
            </div>}
        </section>}

        {progress != null && <Progress value={progress} className="w-full">
            <ProgressLabel>Upload progress</ProgressLabel>
            <ProgressValue/>
        </Progress>}

        {!showPreview && children}
        {previewOpen && file && isPdf && <PdfDocumentPreview file={file} onClose={() => setPreviewOpen(false)}/>}
    </div>;
}
