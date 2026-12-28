import {Link} from '@inertiajs/react';
import {ArrowDownUp, Check, CheckCircle2, ChevronDown, Eye, FileText, Info, Layers, LayoutGrid, List, LoaderCircleIcon, MoreHorizontal, Repeat2, Search, Trash2} from '@/components/icons';
import {Popover, PopoverContent, PopoverTrigger} from '@/components/ui/popover';
import {PdfDocumentPreview} from '@/components/tools/pdf/pdf-document-preview';
import {ToolFilePreview} from '@/components/tools/tool-file-preview';
import {ToolIconTile} from '@/components/tools/tool-icon';
import {formatFileSize} from '@/lib/format-file-size';
import {cn} from '@/lib/utils';
import {useState} from 'react';
import type {Tool} from '@/types';

type Props = {
    file: File | null;
    format: string | null;
    filename: string;
    fileSize: number;
    pageCount?: number | null;
    disabled?: boolean;
    uploading?: boolean;
    relatedTools?: Tool[];
    allAppsRoute?: string;
    onReplace: () => void;
    onRemove: () => void;
};

export function UploadedDocumentTable({file, format, filename, fileSize, pageCount, disabled = false, uploading = false, relatedTools = [], allAppsRoute = '/workspace', onReplace, onRemove}: Props) {
    const [query, setQuery] = useState('');
    const [sort, setSort] = useState<'added' | 'name'>('added');
    const [fileType, setFileType] = useState<'all' | 'pdf'>('all');
    const [grouped, setGrouped] = useState(false);
    const [view, setView] = useState<'list' | 'grid'>('list');
    const [menuOpen, setMenuOpen] = useState(false);
    const [infoOpen, setInfoOpen] = useState(false);
    const [previewOpen, setPreviewOpen] = useState(false);
    const isPdf = Boolean(file && (format === 'pdf' || file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')));
    const visible = (query.trim() === '' || filename.toLowerCase().includes(query.trim().toLowerCase())) && (fileType === 'all' || fileType === 'pdf');
    const countLabel = visible ? '1 file' : '0 files';
    const meta = [`PDF`, formatFileSize(fileSize), pageCount != null ? `${pageCount} ${pageCount === 1 ? 'page' : 'pages'}` : null].filter(Boolean).join(' · ');

    const openPreview = () => {
        if (isPdf) {
            setMenuOpen(false);
            setPreviewOpen(true);
        }
    };

    return <>
        <section aria-label="Uploaded file" className="overflow-hidden rounded-xl border bg-white shadow-sm">
            <div className="flex flex-wrap items-center gap-2 border-b px-4 py-2.5">
                <div className="relative">
                    <Search aria-hidden="true" size={14} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400"/>
                    <input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search..." aria-label="Search uploaded files" className="h-9 w-40 rounded-lg border bg-white pl-8 pr-2 text-sm text-slate-700 outline-none placeholder:text-slate-400 focus:border-brand-secondary sm:w-52"/>
                </div>
                <div className="ml-auto flex flex-wrap items-center gap-2">
                    <button type="button" onClick={() => setSort(value => value === 'added' ? 'name' : 'added')} className="inline-flex h-9 items-center gap-1.5 rounded-lg border bg-white px-2.5 text-sm font-semibold text-slate-600 transition-colors hover:border-brand-secondary hover:text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary">
                        <ArrowDownUp aria-hidden="true" size={14}/>{sort === 'added' ? 'Order added' : 'Name A–Z'}
                    </button>
                    <Popover>
                        <PopoverTrigger asChild>
                            <button type="button" aria-label="Filter by file type" className="inline-flex h-9 items-center gap-1.5 rounded-lg border bg-white px-2.5 text-sm font-semibold text-slate-600 transition-colors hover:border-brand-secondary hover:text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary">
                                {fileType === 'all' ? 'All types' : 'PDF'}<ChevronDown aria-hidden="true" size={14}/>
                            </button>
                        </PopoverTrigger>
                        <PopoverContent className="w-40 p-1" align="end">
                            {(['all', 'pdf'] as const).map(option => <button key={option} type="button" onClick={() => setFileType(option)} className="flex w-full items-center justify-between gap-2 rounded-md px-2 py-1.5 text-left text-sm font-medium text-slate-700 transition-colors hover:bg-brand-soft hover:text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary">
                                <span>{option === 'all' ? 'All types' : 'PDF'}</span>
                                {fileType === option && <Check aria-hidden="true" size={14}/>}
                            </button>)}
                        </PopoverContent>
                    </Popover>
                    <button type="button" aria-pressed={grouped} onClick={() => setGrouped(value => !value)} className={cn('inline-flex h-9 items-center gap-1.5 rounded-lg border bg-white px-2.5 text-sm font-semibold transition-colors hover:border-brand-secondary hover:text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary', grouped ? 'border-brand-secondary bg-brand-soft text-brand-ink' : 'text-slate-600')}>
                        <Layers aria-hidden="true" size={14}/>Group
                    </button>
                </div>
            </div>

            {view === 'list' ? <div className="overflow-x-auto">
                <div className="hidden min-w-[560px] grid-cols-[minmax(0,1fr)_90px_90px_80px_44px] items-center gap-3 border-b px-4 py-2 text-[11px] font-bold uppercase tracking-wide text-slate-400 sm:grid">
                    <span>Name</span>
                    <span>Size</span>
                    <span>Type</span>
                    <span>Status</span>
                    <span/>
                </div>
                {!visible ? <p className="px-4 py-8 text-center text-sm text-slate-500">No files match your search or file type filter.</p> : <div className="flex flex-wrap items-center gap-3 px-4 py-3 sm:grid sm:min-w-[560px] sm:grid-cols-[minmax(0,1fr)_90px_90px_80px_44px]">
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                        <button type="button" onClick={openPreview} disabled={!isPdf} aria-label={`Preview ${filename}`} title={isPdf ? `Preview ${filename}` : undefined} className="shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:cursor-default">
                            <ToolFilePreview file={file} format={format} className="size-11 rounded-none border-0"/>
                        </button>
                        <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-brand-strong" title={filename}>{filename}</p>
                            <p className={cn('mt-0.5 text-xs font-medium', uploading ? 'text-brand-ink' : 'text-emerald-700')}>{uploading ? 'Uploading…' : 'Uploaded'}</p>
                        </div>
                    </div>
                    <span className="text-sm text-slate-500">{formatFileSize(fileSize)}</span>
                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600"><FileText aria-hidden="true" size={15} className="text-brand-secondary"/>PDF</span>
                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700">
                        {uploading ? <LoaderCircleIcon aria-hidden="true" size={16} className="animate-spin text-brand-secondary"/> : <CheckCircle2 aria-hidden="true" size={16}/>}
                        <span className="sr-only">{uploading ? 'Uploading' : 'Uploaded'}</span>
                    </span>
                    <Popover open={menuOpen} onOpenChange={setMenuOpen}>
                        <PopoverTrigger asChild>
                            <button type="button" aria-label={`File actions for ${filename}`} className="grid size-9 place-items-center rounded-lg border bg-white text-slate-500 shadow-sm transition-colors hover:border-brand-secondary hover:bg-brand-soft hover:text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary"><MoreHorizontal aria-hidden="true" size={16}/></button>
                        </PopoverTrigger>
                        <PopoverContent className="w-80 p-3" align="end">
                            <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">File actions</p>
                            <div className="mt-2 grid grid-cols-3 gap-2">
                                <button type="button" disabled={!isPdf} onClick={openPreview} className="flex flex-col items-center justify-center gap-1.5 rounded-lg bg-slate-100 px-2 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-brand-soft hover:text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:pointer-events-none disabled:opacity-40">
                                    <Eye aria-hidden="true" size={18}/>View
                                </button>
                                <button type="button" aria-pressed={infoOpen} onClick={() => setInfoOpen(value => !value)} className={cn('flex flex-col items-center justify-center gap-1.5 rounded-lg px-2 py-2.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary', infoOpen ? 'bg-brand-soft text-brand-ink' : 'bg-slate-100 text-slate-700 hover:bg-brand-soft hover:text-brand-ink')}>
                                    <Info aria-hidden="true" size={18}/>Info
                                </button>
                                <button type="button" disabled={disabled} onClick={() => { setMenuOpen(false); onReplace(); }} className="flex flex-col items-center justify-center gap-1.5 rounded-lg bg-slate-100 px-2 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-brand-soft hover:text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:pointer-events-none disabled:opacity-40">
                                    <Repeat2 aria-hidden="true" size={18}/>Replace
                                </button>
                            </div>
                            {infoOpen && <dl className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1.5 rounded-lg bg-slate-50 p-2.5 text-xs">
                                <div className="min-w-0"><dt className="text-slate-500">File</dt><dd className="truncate font-semibold text-slate-700" title={filename}>{filename}</dd></div>
                                <div><dt className="text-slate-500">Size</dt><dd className="font-semibold text-slate-700">{formatFileSize(fileSize)}</dd></div>
                                <div><dt className="text-slate-500">Type</dt><dd className="font-semibold text-slate-700">PDF</dd></div>
                                <div><dt className="text-slate-500">Pages</dt><dd className="font-semibold text-slate-700">{pageCount ?? '—'}</dd></div>
                            </dl>}
                            <div className="my-3 h-px bg-slate-200"/>
                            <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">Open with</p>
                            <div className="mt-2 grid gap-1">
                                {relatedTools.slice(0, 4).map(related => <Link key={related.id} href={related.route} onClick={() => setMenuOpen(false)} className="flex min-h-10 items-center gap-2.5 rounded-lg px-1.5 text-sm font-medium text-slate-700 transition-colors hover:bg-brand-soft hover:text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary">
                                    <ToolIconTile icon={related.icon} iconUrl={related.iconUrl} background={related.iconBackground} size={16} className="size-8 rounded-lg"/>
                                    <span className="truncate">{related.name}</span>
                                </Link>)}
                                <Link href={allAppsRoute} onClick={() => setMenuOpen(false)} className="flex min-h-10 items-center gap-2.5 rounded-lg px-1.5 text-sm font-medium text-slate-700 transition-colors hover:bg-brand-soft hover:text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary">
                                    <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-slate-100 text-slate-600"><LayoutGrid aria-hidden="true" size={16}/></span>
                                    <span className="truncate">More apps</span>
                                </Link>
                            </div>
                            <div className="my-3 h-px bg-slate-200"/>
                            <button type="button" disabled={disabled} onClick={() => { setMenuOpen(false); onRemove(); }} className="flex min-h-10 w-full items-center gap-2.5 rounded-lg px-1.5 text-left text-sm font-semibold text-red-600 transition-colors hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 disabled:pointer-events-none disabled:opacity-40">
                                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-red-50 text-red-600"><Trash2 aria-hidden="true" size={16}/></span>
                                Remove from list
                            </button>
                        </PopoverContent>
                    </Popover>
                </div>}
            </div> : <div className="grid gap-4 p-4 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
                {!visible ? <p className="col-span-full py-8 text-center text-sm text-slate-500">No files match your search or file type filter.</p> : <div className="rounded-xl border bg-white p-2.5">
                    <button type="button" onClick={openPreview} disabled={!isPdf} aria-label={`Preview ${filename}`} className="block w-full overflow-hidden rounded-lg border border-slate-200 bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:cursor-default">
                        <ToolFilePreview file={file} format={format} className="w-full rounded-none border-0"/>
                    </button>
                    <p className="mt-2 truncate text-sm font-semibold text-brand-strong" title={filename}>{filename}</p>
                    <p className="mt-0.5 text-xs font-medium text-slate-500">{meta}</p>
                    <p className={cn('mt-0.5 text-xs font-medium', uploading ? 'text-brand-ink' : 'text-emerald-700')}>{uploading ? 'Uploading…' : 'Uploaded'}</p>
                </div>}
            </div>}

            <footer className="flex items-center justify-between gap-3 border-t px-4 py-2.5 text-sm text-slate-500">
                <span>{countLabel}</span>
                <div className="inline-flex items-center gap-0.5 rounded-lg border bg-white p-0.5">
                    <button type="button" aria-label="List view" aria-pressed={view === 'list'} onClick={() => setView('list')} className={cn('grid size-7 place-items-center rounded-md transition-colors', view === 'list' ? 'bg-slate-100 text-brand-ink' : 'text-slate-400 hover:text-brand-ink')}><List aria-hidden="true" size={15}/></button>
                    <button type="button" aria-label="Grid view" aria-pressed={view === 'grid'} onClick={() => setView('grid')} className={cn('grid size-7 place-items-center rounded-md transition-colors', view === 'grid' ? 'bg-slate-100 text-brand-ink' : 'text-slate-400 hover:text-brand-ink')}><LayoutGrid aria-hidden="true" size={15}/></button>
                </div>
            </footer>
        </section>
        {previewOpen && file && isPdf && <PdfDocumentPreview file={file} onClose={() => setPreviewOpen(false)}/>}
    </>;
}
