import {Link} from '@inertiajs/react';
import {Eye, FileText, LayoutGrid, MoreHorizontal, Repeat2, Trash2} from '@/components/icons';
import {Popover, PopoverContent, PopoverTrigger} from '@/components/ui/popover';
import {PdfDocumentPreview} from '@/components/tools/pdf/pdf-document-preview';
import {ToolFilePreview} from '@/components/tools/tool-file-preview';
import {ToolIconTile} from '@/components/tools/tool-icon';
import {formatFileSize} from '@/lib/format-file-size';
import {cn} from '@/lib/utils';
import {useState, type PropsWithChildren, type ReactNode} from 'react';
import type {Tool} from '@/types';

type StatusTone = 'brand' | 'amber' | 'emerald' | 'slate';

type Props = PropsWithChildren<{
    file: File | null;
    format: string | null;
    filename: string;
    fileSize: number;
    pageCount?: number | null;
    status: {label: string; tone?: StatusTone};
    disabled?: boolean;
    relatedTools?: Tool[];
    allAppsRoute?: string;
    footerNote?: ReactNode;
    onReplace: () => void;
    onRemove: () => void;
}>;

const statusClasses: Record<StatusTone, string> = {
    brand: 'bg-brand-soft text-brand-ink',
    amber: 'bg-amber-50 text-amber-800',
    emerald: 'bg-emerald-50 text-emerald-700',
    slate: 'bg-slate-100 text-slate-600',
};

export function UploadedPdfTable({
    file,
    format,
    filename,
    fileSize,
    pageCount,
    status,
    disabled = false,
    relatedTools = [],
    allAppsRoute = '/workspace',
    footerNote,
    onReplace,
    onRemove,
    children,
}: Props) {
    const [menuOpen, setMenuOpen] = useState(false);
    const [previewOpen, setPreviewOpen] = useState(false);
    const isPdf = Boolean(file && (format === 'pdf' || file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')));

    const openPreview = () => {
        if (isPdf) {
            setMenuOpen(false);
            setPreviewOpen(true);
        }
    };

    return <>
        <section aria-label="Uploaded file" className="overflow-hidden rounded-xl border bg-white shadow-sm">
            <div className="overflow-x-auto">
                <div className="hidden min-w-[560px] grid-cols-[minmax(0,1fr)_100px_100px_150px_88px] items-center gap-3 border-b px-4 py-2 text-[11px] font-bold uppercase tracking-wide text-slate-400 sm:grid">
                    <span>Name</span>
                    <span>Pages</span>
                    <span>Size</span>
                    <span>Status</span>
                    <span className="sr-only">Actions</span>
                </div>
                <div className="flex flex-wrap items-center gap-3 px-4 py-3 sm:grid sm:min-w-[560px] sm:grid-cols-[minmax(0,1fr)_100px_100px_150px_88px]">
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                        <button type="button" onClick={openPreview} disabled={!isPdf} aria-label={`Preview ${filename}`} title={isPdf ? `Preview ${filename}` : undefined} className="grid h-12 w-9 shrink-0 place-items-center overflow-hidden rounded-lg border border-slate-200 bg-white transition-colors hover:border-brand-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:cursor-default disabled:hover:border-slate-200">
                            {file ? <ToolFilePreview file={file} format={format} className="h-12 w-9 rounded-none border-0"/> : <FileText aria-hidden="true" size={18} className="text-brand-secondary"/>}
                        </button>
                        <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-brand-strong" title={filename}>{filename}</p>
                            <p className="mt-0.5 text-xs font-medium text-emerald-700">Uploaded</p>
                        </div>
                    </div>
                    <span className="text-sm text-slate-500">{pageCount != null ? `${pageCount} ${pageCount === 1 ? 'page' : 'pages'}` : '—'}</span>
                    <span className="text-sm text-slate-500">{formatFileSize(fileSize)}</span>
                    <span>
                        <span className={cn('inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold', statusClasses[status.tone ?? 'brand'])}>{status.label}</span>
                    </span>
                    <div className="flex items-center justify-end gap-1.5">
                        <Popover open={menuOpen} onOpenChange={setMenuOpen}>
                            <PopoverTrigger asChild>
                                <button type="button" aria-label={`File actions for ${filename}`} className="grid size-9 place-items-center rounded-lg border bg-white text-slate-500 shadow-sm transition-colors hover:border-brand-secondary hover:bg-brand-soft hover:text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary">
                                    <MoreHorizontal aria-hidden="true" size={16}/>
                                </button>
                            </PopoverTrigger>
                            <PopoverContent className="w-72 p-3" align="end">
                                <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">File actions</p>
                                <div className="mt-2 grid grid-cols-2 gap-2">
                                    <button type="button" disabled={!isPdf} onClick={openPreview} className="flex flex-col items-center justify-center gap-1.5 rounded-lg bg-slate-100 px-2 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-brand-soft hover:text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:pointer-events-none disabled:opacity-40">
                                        <Eye aria-hidden="true" size={18}/>View
                                    </button>
                                    <button type="button" disabled={disabled} onClick={() => { setMenuOpen(false); onReplace(); }} className="flex flex-col items-center justify-center gap-1.5 rounded-lg bg-slate-100 px-2 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-brand-soft hover:text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:pointer-events-none disabled:opacity-40">
                                        <Repeat2 aria-hidden="true" size={18}/>Replace
                                    </button>
                                </div>
                                {relatedTools.length > 0 && <>
                                    <div className="my-3 h-px bg-slate-200"/>
                                    <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">Open with</p>
                                    <div className="mt-2 grid gap-1">
                                        {relatedTools.slice(0, 3).map(related => <Link key={related.id} href={related.route} onClick={() => setMenuOpen(false)} className="flex min-h-10 items-center gap-2.5 rounded-lg px-1.5 text-sm font-medium text-slate-700 transition-colors hover:bg-brand-soft hover:text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary">
                                            <ToolIconTile icon={related.icon} iconUrl={related.iconUrl} background={related.iconBackground} size={16} className="size-8 rounded-lg"/>
                                            <span className="truncate">{related.name}</span>
                                        </Link>)}
                                        <Link href={allAppsRoute} onClick={() => setMenuOpen(false)} className="flex min-h-10 items-center gap-2.5 rounded-lg px-1.5 text-sm font-medium text-slate-700 transition-colors hover:bg-brand-soft hover:text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary">
                                            <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-slate-100 text-slate-600"><LayoutGrid aria-hidden="true" size={16}/></span>
                                            <span className="truncate">More apps</span>
                                        </Link>
                                    </div>
                                </>}
                            </PopoverContent>
                        </Popover>
                        <button type="button" disabled={disabled} onClick={onRemove} aria-label={`Remove ${filename}`} title={`Remove ${filename}`} className="grid size-9 place-items-center rounded-lg border bg-white text-slate-500 shadow-sm transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 disabled:pointer-events-none disabled:opacity-40">
                            <Trash2 aria-hidden="true" size={16} strokeWidth={2}/>
                        </button>
                    </div>
                </div>
            </div>
            <footer className="flex flex-wrap items-center justify-between gap-2 border-t px-4 py-2.5 text-xs text-slate-500">
                <span>1 file</span>
                {footerNote && <span>{footerNote}</span>}
            </footer>
        </section>
        {children}
        {previewOpen && file && isPdf && <PdfDocumentPreview file={file} onClose={() => setPreviewOpen(false)}/>}
    </>;
}
