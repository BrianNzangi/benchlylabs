import {FileText, LoaderCircleIcon, Trash2} from '@/components/icons';
import {ToolFilePreview} from '@/components/tools/tool-file-preview';
import {formatFileSize} from '@/lib/format-file-size';
import type {PdfToWordFile} from '@/types';

export type ToWordFileRow = {
    id: string;
    file: File | null;
    name: string;
    fileSize: number;
    pageCount: number | null;
    documentType?: PdfToWordFile['documentType'];
    ocrRequired?: boolean;
    uploading?: boolean;
};

const typeLabels: Record<PdfToWordFile['documentType'], string> = {
    native: 'Editable text',
    image_only: 'Scanned · OCR',
    mixed: 'Mixed · OCR',
};

const typeClasses: Record<PdfToWordFile['documentType'], string> = {
    native: 'bg-emerald-50 text-emerald-700',
    image_only: 'bg-amber-50 text-amber-800',
    mixed: 'bg-amber-50 text-amber-800',
};

export function ToWordFileTable({rows, disabled = false, uploading = false, onRemove}: {rows: ToWordFileRow[]; disabled?: boolean; uploading?: boolean; onRemove: (index: number) => void}) {
    return <section aria-label="Uploaded files" className="overflow-hidden rounded-xl border bg-white shadow-sm">
        <div className="overflow-x-auto">
            <div className="hidden min-w-[560px] grid-cols-[minmax(0,1fr)_100px_100px_120px_44px] items-center gap-3 border-b px-4 py-2 text-[11px] font-bold uppercase tracking-wide text-slate-400 sm:grid">
                <span>Name</span>
                <span>Pages</span>
                <span>Size</span>
                <span>Status</span>
                <span/>
            </div>
            <ul className="divide-y">
                {rows.map((row, index) => <li key={`${row.id}-${index}`} className="flex flex-wrap items-center gap-3 px-4 py-3 sm:grid sm:min-w-[560px] sm:grid-cols-[minmax(0,1fr)_100px_100px_120px_44px]">
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                        <span className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-lg border border-slate-200 bg-white">
                            {row.file
                                ? <ToolFilePreview file={row.file} format="pdf" className="size-11 rounded-none border-0"/>
                                : <FileText aria-hidden="true" size={18} className="text-brand-secondary"/>}
                        </span>
                        <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-brand-strong" title={row.name}>{row.name}</p>
                            <p className={row.uploading || uploading ? 'mt-0.5 text-xs font-medium text-brand-ink' : 'mt-0.5 text-xs font-medium text-emerald-700'}>
                                {row.uploading || uploading ? 'Uploading…' : 'Uploaded'}
                            </p>
                        </div>
                    </div>
                    <span className="text-sm text-slate-500">{row.pageCount != null ? `${row.pageCount} ${row.pageCount === 1 ? 'page' : 'pages'}` : '—'}</span>
                    <span className="text-sm text-slate-500">{formatFileSize(row.fileSize)}</span>
                    <span>
                        {row.documentType
                            ? <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ${typeClasses[row.documentType]}`}>{typeLabels[row.documentType]}</span>
                            : <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
                                {(row.uploading || uploading) && <LoaderCircleIcon aria-hidden="true" size={14} className="animate-spin text-brand-secondary"/>}
                                Inspecting…
                            </span>}
                    </span>
                    <button
                        type="button"
                        disabled={disabled}
                        onClick={() => onRemove(index)}
                        aria-label={`Remove ${row.name}`}
                        title={`Remove ${row.name}`}
                        className="grid size-9 place-items-center rounded-lg border bg-white text-slate-500 shadow-sm transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 disabled:pointer-events-none disabled:opacity-40"
                    >
                        <Trash2 aria-hidden="true" size={16} strokeWidth={2}/>
                    </button>
                </li>)}
            </ul>
        </div>
        <footer className="flex items-center justify-between gap-3 border-t px-4 py-2.5 text-xs text-slate-500">
            <span>{rows.length} {rows.length === 1 ? 'file' : 'files'}</span>
            <span>Converted together as separate Word files</span>
        </footer>
    </section>;
}
