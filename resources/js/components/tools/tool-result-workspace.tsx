import {Link, usePage} from '@inertiajs/react';
import {AlertTriangle, ArrowDownUp, ArrowRight, Check, CheckCircle2, ChevronDown, Download, FileText, LayoutGrid, List, MoreHorizontal, PencilLine, RotateCcw, Search, Trash2} from '@/components/icons';
import {Popover, PopoverContent, PopoverTrigger} from '@/components/ui/popover';
import {SocialFacebookIcon, SocialLinkedInIcon, SocialXIcon} from '@/components/social-icons';
import {ToolIcon} from '@/components/tools/tool-icon';
import {formatFileSize} from '@/lib/format-file-size';
import {cn} from '@/lib/utils';
import type {MouseEvent, ReactNode} from 'react';
import {useMemo, useState} from 'react';
import type {Tool} from '@/types';

export type ToolResultMetric = {label: string; value: string};

export type ToolResultFile = {
    id: string;
    filename: string;
    fileSize?: number | null;
    meta?: string;
    downloadUrl: string;
};

type Props = {
    toolId: string;
    tone?: 'success' | 'warning';
    title: string;
    summary?: string;
    filename?: string | null;
    size?: number | null;
    metrics?: ToolResultMetric[];
    files?: ToolResultFile[];
    downloadUrl?: string | null;
    downloadLabel?: string;
    downloadAllUrl?: string | null;
    downloadAllLabel?: string;
    expiresAt?: string | null;
    ttlMinutes: number;
    originalSize?: number | null;
    resultSize?: number | null;
    savedBytes?: number | null;
    savedPercent?: number | null;
    onDownload?: (event: MouseEvent<HTMLAnchorElement>) => void;
    onKeepEditing?: () => void;
    onNewTask?: () => void;
    onDeleteFiles?: () => void;
    relatedTools?: Tool[];
    actions?: ReactNode;
    note?: ReactNode;
};

type FileTypeFilter = 'all' | 'images' | 'vector' | 'videos' | 'audio' | 'documents' | 'fonts' | 'other';

const fileTypeOptions: {value: FileTypeFilter; label: string; extensions?: string[]}[] = [
    {value: 'all', label: 'All types'},
    {value: 'images', label: 'Images', extensions: ['jpg', 'jpeg', 'png', 'webp', 'gif', 'bmp', 'tif', 'tiff', 'heic']},
    {value: 'vector', label: 'Vector', extensions: ['svg', 'eps', 'ai']},
    {value: 'videos', label: 'Videos', extensions: ['mp4', 'mov', 'avi', 'mkv', 'webm']},
    {value: 'audio', label: 'Audio', extensions: ['mp3', 'wav', 'ogg', 'm4a', 'flac', 'aac']},
    {value: 'documents', label: 'Documents', extensions: ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'txt', 'rtf', 'odt', 'csv']},
    {value: 'fonts', label: 'Fonts', extensions: ['ttf', 'otf', 'woff', 'woff2']},
    {value: 'other', label: 'Other'},
];

const suggestionTones = [
    {surface: 'bg-[#FFF1E6] dark:bg-[#3A2620]', icon: 'text-[#EA580C] dark:text-[#FDBA74]'},
    {surface: 'bg-[#F1EAFE] dark:bg-[#2B2140]', icon: 'text-[#7C3AED] dark:text-[#C4B5FD]'},
    {surface: 'bg-[#E8F7F1] dark:bg-[#15352C]', icon: 'text-[#0F9F6E] dark:text-[#6EE7B7]'},
    {surface: 'bg-[#FFE8EE] dark:bg-[#3B2029]', icon: 'text-[#E11D48] dark:text-[#FDA4AF]'},
];

function extensionOf(filename: string): string {
    const parts = filename.split('.');
    const extension = parts.length > 1 ? parts.pop() : null;

    return extension ? extension.toUpperCase() : 'FILE';
}

function fileTypeOf(filename: string): FileTypeFilter {
    const extension = filename.split('.').pop()?.toLowerCase() ?? '';
    const group = fileTypeOptions.find(option => option.extensions?.includes(extension));

    return group?.value ?? 'other';
}

export function ToolResultWorkspace({
    toolId,
    tone = 'success',
    title,
    summary,
    filename,
    size,
    files = [],
    downloadUrl,
    downloadLabel = 'Download file',
    downloadAllUrl,
    downloadAllLabel = 'Download all',
    onDownload,
    onKeepEditing,
    onNewTask,
    onDeleteFiles,
    relatedTools = [],
}: Props) {
    const [selected, setSelected] = useState<Set<string>>(new Set());
    const [query, setQuery] = useState('');
    const [sortAsc, setSortAsc] = useState(true);
    const [fileType, setFileType] = useState<FileTypeFilter>('all');
    const [view, setView] = useState<'list' | 'grid'>('list');
    const success = tone === 'success';
    const StatusIcon = success ? CheckCircle2 : AlertTriangle;
    const statusTone = success ? 'text-emerald-700' : 'text-amber-700';
    const primaryUrl = downloadAllUrl ?? downloadUrl;
    const primaryLabel = downloadAllUrl ? downloadAllLabel : downloadLabel;
    const resultFiles: ToolResultFile[] = files.length > 0
        ? files
        : (filename || size != null || downloadUrl)
            ? [{
                id: 'primary',
                filename: filename ?? 'Your file',
                fileSize: size ?? null,
                downloadUrl: downloadUrl ?? downloadAllUrl ?? '',
            }]
            : [];
    const primaryFilename = filename ?? resultFiles[0]?.filename ?? 'Your file';
    const fileCount = resultFiles.length;
    const filteredFiles = useMemo(() => {
        const term = query.trim().toLowerCase();
        const next = resultFiles.filter(file => (term === '' || file.filename.toLowerCase().includes(term)) && (fileType === 'all' || fileTypeOf(file.filename) === fileType));

        return [...next].sort((first, second) => sortAsc ? first.filename.localeCompare(second.filename, undefined, {numeric: true}) : second.filename.localeCompare(first.filename, undefined, {numeric: true}));
    }, [fileType, query, resultFiles, sortAsc]);
    const activeFileType = fileTypeOptions.find(option => option.value === fileType) ?? fileTypeOptions[0];
    const allSelected = filteredFiles.length > 0 && filteredFiles.every(file => selected.has(file.id));
    const toggleAll = () => setSelected(current => {
        const next = new Set(current);
        if (allSelected) {
            filteredFiles.forEach(file => next.delete(file.id));
        } else {
            filteredFiles.forEach(file => next.add(file.id));
        }

        return next;
    });
    const toggleFile = (id: string) => setSelected(current => {
        const next = new Set(current);
        if (next.has(id)) {
            next.delete(id);
        } else {
            next.add(id);
        }

        return next;
    });
    const allAppsRoute = toolId.startsWith('document') ? '/documents' : '/pdf';
    const page = usePage<{appUrl?: string}>();
    const sharePath = page.url.split(/[?#]/, 1)[0];
    const baseUrl = (page.props.appUrl ?? '').replace(/\/$/, '');
    const shareUrl = encodeURIComponent(`${baseUrl}${sharePath}`);
    const shareText = encodeURIComponent('Check out this free PDF tool on Benchly Labs.');
    const shareLinks = [
        {label: 'Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${shareUrl}`, icon: <SocialFacebookIcon size={16}/>},
        {label: 'X', href: `https://twitter.com/intent/tweet?url=${shareUrl}&text=${shareText}`, icon: <SocialXIcon size={14} className="text-slate-900 dark:text-white"/>},
        {label: 'LinkedIn', href: `https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}`, icon: <SocialLinkedInIcon size={15}/>},
    ];

    return <div data-tool-result className="w-full text-left">
        <div className="sticky top-12 z-20 mb-4 overflow-hidden rounded-xl border bg-white">
            <div className="flex flex-wrap items-center gap-3 px-4 py-3">
                <span className={cn('grid size-9 shrink-0 place-items-center rounded-full', success ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700')}>
                    <StatusIcon aria-hidden="true" size={18}/>
                </span>
                <div className="min-w-0 flex-1">
                    <h2 data-result-heading tabIndex={-1} className="truncate text-sm font-bold text-brand-heading outline-none" title={title}>{primaryFilename}</h2>
                    <p className="mt-0.5 truncate text-xs text-slate-500">{summary ?? formatFileSize(size ?? 0)}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                    {onKeepEditing && <button type="button" onClick={onKeepEditing} className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg border bg-white px-3 text-xs font-semibold text-brand-ink transition-colors hover:border-brand-secondary hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary">
                        <PencilLine aria-hidden="true" size={14}/>Keep editing
                    </button>}
                    {onNewTask && <button type="button" onClick={onNewTask} className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg border bg-white px-3 text-xs font-semibold text-brand-ink transition-colors hover:border-brand-secondary hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary">
                        <RotateCcw aria-hidden="true" size={14}/>New task
                    </button>}
                    {onDeleteFiles && <button type="button" onClick={onDeleteFiles} className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 text-xs font-semibold text-red-600 transition-colors hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600">
                        <Trash2 aria-hidden="true" size={14}/>Delete my files
                    </button>}
                    {primaryUrl && <a href={primaryUrl} data-result-primary onClick={onDownload} className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg bg-brand-secondary px-3.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary">
                        <Download aria-hidden="true" size={14}/>{primaryLabel}
                    </a>}
                </div>
            </div>
        </div>

        <div className="mx-auto w-full max-w-4xl space-y-5">
        {fileCount > 0 && <section aria-labelledby="tool-result-files-heading" className="overflow-hidden rounded-xl border bg-white">
            <h2 id="tool-result-files-heading" className="sr-only">Result files</h2>
            <div className="flex flex-wrap items-center gap-2 border-b px-4 py-2.5">
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-600">
                    <input type="checkbox" checked={allSelected} onChange={toggleAll} className="size-4 rounded border-slate-300 accent-brand-secondary"/>
                    Select All
                </label>
                <span className="text-xs text-slate-500">{filteredFiles.length} {filteredFiles.length === 1 ? 'file' : 'files'}</span>
                <div className="ml-auto flex flex-wrap items-center gap-2">
                    <div className="relative">
                        <Search aria-hidden="true" size={14} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400"/>
                        <input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search..." aria-label="Search result files" className="h-8 w-36 rounded-lg border bg-white pl-8 pr-2 text-xs text-slate-700 outline-none placeholder:text-slate-400 focus:border-brand-secondary sm:w-44"/>
                    </div>
                    <button type="button" onClick={() => setSortAsc(value => !value)} className="inline-flex h-8 items-center gap-1.5 rounded-lg border bg-white px-2.5 text-xs font-semibold text-slate-600 transition-colors hover:border-brand-secondary hover:text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary">
                        <ArrowDownUp aria-hidden="true" size={14} strokeWidth={2}/>{sortAsc ? 'Name A–Z' : 'Name Z–A'}
                    </button>
                    <Popover>
                        <PopoverTrigger asChild>
                            <button type="button" aria-label="Filter by file type" className="inline-flex h-8 items-center gap-1.5 rounded-lg border bg-white px-2.5 text-xs font-semibold text-slate-600 transition-colors hover:border-brand-secondary hover:text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary">
                                {activeFileType.label}<ChevronDown aria-hidden="true" size={13}/>
                            </button>
                        </PopoverTrigger>
                        <PopoverContent className="w-44 p-1" align="end">
                            <p className="px-2 py-1.5 text-[11px] font-bold uppercase tracking-wide text-slate-400">File type</p>
                            {fileTypeOptions.map(option => <button key={option.value} type="button" onClick={() => setFileType(option.value)} className="flex w-full items-center justify-between gap-2 rounded-md px-2 py-1.5 text-left text-sm font-medium text-slate-700 transition-colors hover:bg-brand-soft hover:text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary">
                                <span>{option.label}</span>
                                {fileType === option.value && <Check aria-hidden="true" size={14}/>}
                            </button>)}
                        </PopoverContent>
                    </Popover>
                </div>
            </div>

            {view === 'list' ? <div className="overflow-x-auto">
                <div className="hidden min-w-[640px] grid-cols-[minmax(0,1fr)_100px_80px_90px_140px_36px] items-center gap-3 border-b px-4 py-2 text-[11px] font-bold uppercase tracking-wide text-slate-400 sm:grid">
                    <span>Name</span>
                    <span>Size</span>
                    <span>Type</span>
                    <span>Status</span>
                    <span/>
                    <span/>
                </div>
                <ul className="divide-y">
                    {filteredFiles.length === 0 && <li className="px-4 py-8 text-center text-sm text-slate-500">No files match your search or file type filter.</li>}
                    {filteredFiles.map(file => <li key={file.id} className="flex flex-wrap items-center gap-3 px-4 py-3 sm:grid sm:min-w-[640px] sm:grid-cols-[minmax(0,1fr)_100px_80px_90px_140px_36px]">
                        <div className="flex min-w-0 flex-1 items-center gap-3">
                            <input type="checkbox" checked={selected.has(file.id)} onChange={() => toggleFile(file.id)} aria-label={`Select ${file.filename}`} className="size-4 shrink-0 rounded border-slate-300 accent-brand-secondary"/>
                            <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand-ink"><FileText aria-hidden="true" size={19}/></span>
                            <div className="min-w-0">
                                <p className="truncate text-sm font-semibold text-brand-strong" title={file.filename}>{file.filename}</p>
                                <p className={cn('mt-0.5 text-xs font-medium', statusTone)}>{success ? 'Complete' : 'Needs attention'}</p>
                            </div>
                        </div>
                        {file.fileSize != null && <span className="text-xs text-slate-500">{formatFileSize(file.fileSize)}</span>}
                        <span className="text-xs font-semibold text-slate-600">{extensionOf(file.filename)}</span>
                        <span className={cn('inline-flex items-center gap-1.5 text-xs font-semibold', statusTone)}><StatusIcon aria-hidden="true" size={16}/>{success ? 'Complete' : 'Warning'}</span>
                        <div className="flex justify-end">
                            {file.downloadUrl && <a href={file.downloadUrl} className="inline-flex min-h-8 items-center justify-center gap-1.5 rounded-lg bg-brand-secondary px-3 text-xs font-semibold text-white transition-colors hover:bg-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary">
                                <Download aria-hidden="true" size={13}/>Download
                            </a>}
                        </div>
                        <Popover>
                            <PopoverTrigger asChild>
                                <button type="button" aria-label={`File actions for ${file.filename}`} className="grid size-8 place-items-center rounded-lg border bg-white text-slate-500 shadow-sm transition-colors hover:border-brand-secondary hover:bg-brand-soft hover:text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary"><MoreHorizontal aria-hidden="true" size={16}/></button>
                            </PopoverTrigger>
                            <PopoverContent className="w-64 p-1.5" align="end">
                                <p className="px-2 py-1 text-[11px] font-bold uppercase tracking-wide text-slate-400">File actions</p>
                                {file.downloadUrl && <a href={file.downloadUrl} className="flex min-h-9 items-center gap-2 rounded-md px-2 text-sm font-medium text-brand-ink transition-colors hover:bg-brand-soft"><Download aria-hidden="true" size={15}/>Download {file.filename}</a>}
                                {relatedTools.length > 0 && <>
                                    <div className="my-1.5 h-px bg-slate-200"/>
                                    <p className="px-2 py-1 text-[11px] font-bold uppercase tracking-wide text-slate-400">Open with</p>
                                    {relatedTools.slice(0, 4).map(related => <Link key={related.id} href={related.route} className="flex min-h-9 items-center gap-2 rounded-md px-2 text-sm font-medium text-slate-700 transition-colors hover:bg-brand-soft hover:text-brand-ink"><span className="text-brand-ink">{related.name}</span><ArrowRight aria-hidden="true" size={13} className="ml-auto"/></Link>)}
                                </>}
                                <div className="my-1.5 h-px bg-slate-200"/>
                                <Link href={allAppsRoute} className="flex min-h-9 items-center gap-2 rounded-md px-2 text-sm font-medium text-slate-700 transition-colors hover:bg-brand-soft hover:text-brand-ink"><LayoutGrid aria-hidden="true" size={15}/>More apps</Link>
                            </PopoverContent>
                        </Popover>
                    </li>)}
                </ul>
            </div> : <div className="grid gap-4 p-4 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
                {filteredFiles.length === 0 && <p className="col-span-full py-8 text-center text-sm text-slate-500">No files match your search or file type filter.</p>}
                {filteredFiles.map(file => <div key={file.id} className="relative flex flex-col rounded-xl border bg-white p-2.5">
                    <div className="relative grid aspect-[4/3] place-items-center overflow-hidden rounded-lg border bg-slate-50 text-brand-secondary">
                        <FileText aria-hidden="true" size={42}/>
                        <span className="absolute bottom-2 right-2 grid size-5 place-items-center rounded-full bg-emerald-600 text-white"><CheckCircle2 aria-hidden="true" size={13}/></span>
                    </div>
                    <p className="mt-2 truncate text-xs font-semibold text-brand-strong" title={file.filename}>{file.filename}</p>
                    <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500">
                        <span>{extensionOf(file.filename)}</span>
                        {file.fileSize != null && <span>{formatFileSize(file.fileSize)}</span>}
                    </div>
                    {file.downloadUrl && <a href={file.downloadUrl} className="mt-2 inline-flex min-h-8 items-center justify-center gap-1.5 rounded-lg border text-xs font-semibold text-brand-ink transition-colors hover:border-brand-secondary hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary"><Download aria-hidden="true" size={13}/>Download</a>}
                </div>)}
            </div>}

            <footer className="flex items-center justify-between gap-3 border-t px-4 py-2.5 text-xs text-slate-500">
                <span>{fileCount} {fileCount === 1 ? 'file' : 'files'}</span>
                <div className="inline-flex items-center gap-0.5 rounded-lg border bg-white p-0.5">
                    <button type="button" aria-label="List view" aria-pressed={view === 'list'} onClick={() => setView('list')} className={cn('grid size-7 place-items-center rounded-md transition-colors', view === 'list' ? 'bg-slate-100 text-brand-ink' : 'text-slate-400 hover:text-brand-ink')}><List aria-hidden="true" size={15}/></button>
                    <button type="button" aria-label="Grid view" aria-pressed={view === 'grid'} onClick={() => setView('grid')} className={cn('grid size-7 place-items-center rounded-md transition-colors', view === 'grid' ? 'bg-slate-100 text-brand-ink' : 'text-slate-400 hover:text-brand-ink')}><LayoutGrid aria-hidden="true" size={15}/></button>
                </div>
            </footer>
        </section>}

        <section aria-label="Use the PDF in another app" className="rounded-xl border bg-white p-5 sm:p-6">
            <h2 className="text-base font-bold text-brand-heading">Continue to...</h2>
            <div className="mt-4 grid gap-x-6 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
                {relatedTools.slice(0, 5).map((related, index) => {
                    const tone = suggestionTones[index % suggestionTones.length];

                    return <Link key={related.id} href={related.route} className="group flex min-w-0 items-center gap-3 rounded-lg px-2 py-2.5 transition-colors hover:bg-brand-soft/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary">
                        <span className={cn('grid size-11 shrink-0 place-items-center rounded-xl', tone.surface, tone.icon)}><ToolIcon icon={related.icon} size={19}/></span>
                        <span className="min-w-0 flex-1 truncate text-sm font-semibold text-slate-700 group-hover:text-brand-ink">{related.name}</span>
                        <ArrowRight aria-hidden="true" size={15} className="shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-brand-ink"/>
                    </Link>;
                })}
                <Link href={allAppsRoute} className="group flex min-w-0 items-center gap-3 rounded-lg px-2 py-2.5 transition-colors hover:bg-brand-soft/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary">
                    <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand-secondary"><LayoutGrid aria-hidden="true" size={19}/></span>
                    <span className="min-w-0 flex-1 truncate text-sm font-semibold text-slate-700 group-hover:text-brand-ink">All apps</span>
                    <ArrowRight aria-hidden="true" size={15} className="shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-brand-ink"/>
                </Link>
            </div>
        </section>

        <section aria-labelledby="share-tool-heading" className="rounded-xl border bg-white p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                    <h2 id="share-tool-heading" className="text-sm font-bold text-brand-heading">Want to support us?</h2>
                    <p className="mt-0.5 text-xs leading-5 text-slate-500">Let friends in on the secret and share your new favorite tool.</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                    {shareLinks.map(link => <a key={link.label} href={link.href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-9 items-center justify-center gap-2 rounded-lg border bg-white px-3.5 text-xs font-semibold text-brand-ink transition-colors hover:border-brand-secondary hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary">{link.icon}{link.label}</a>)}
                </div>
            </div>
        </section>
        </div>
    </div>;
}
