import {Link} from '@inertiajs/react';
import {Download, Eye, Info, LayoutGrid, MoreHorizontal, Trash2} from '@/components/icons';
import {Popover, PopoverContent, PopoverTrigger} from '@/components/ui/popover';
import {ToolIcon} from '@/components/tools/tool-icon';
import {formatFileSize} from '@/lib/format-file-size';
import {cn} from '@/lib/utils';
import {useState} from 'react';
import type {Tool} from '@/types';

type Props = {
    file: {
        filename: string;
        fileSize?: number | null;
        meta?: string;
        downloadUrl: string;
    };
    relatedTools: Tool[];
    allAppsRoute: string;
    onRemove?: () => void;
};

export function ResultFileActions({file, relatedTools, allAppsRoute, onRemove}: Props) {
    const [open, setOpen] = useState(false);
    const [infoOpen, setInfoOpen] = useState(false);
    const extension = file.filename.split('.').pop()?.toUpperCase() ?? 'FILE';

    return <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
            <button type="button" aria-label={`File actions for ${file.filename}`} className="grid size-9 place-items-center rounded-lg border bg-white text-slate-500 shadow-sm transition-colors hover:border-brand-secondary hover:bg-brand-soft hover:text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary">
                <MoreHorizontal aria-hidden="true" size={16}/>
            </button>
        </PopoverTrigger>
        <PopoverContent className="w-80 p-3" align="end">
            <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">File actions</p>
            <div className="mt-2 grid grid-cols-3 gap-2">
                <a href={file.downloadUrl} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)} className="flex flex-col items-center justify-center gap-1.5 rounded-lg bg-slate-100 px-2 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-brand-soft hover:text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary">
                    <Eye aria-hidden="true" size={18}/>View
                </a>
                <button type="button" aria-pressed={infoOpen} onClick={() => setInfoOpen(value => !value)} className={cn('flex flex-col items-center justify-center gap-1.5 rounded-lg px-2 py-2.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary', infoOpen ? 'bg-brand-soft text-brand-ink' : 'bg-slate-100 text-slate-700 hover:bg-brand-soft hover:text-brand-ink')}>
                    <Info aria-hidden="true" size={18}/>Info
                </button>
                <a href={file.downloadUrl} onClick={() => setOpen(false)} className="flex flex-col items-center justify-center gap-1.5 rounded-lg bg-slate-100 px-2 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-brand-soft hover:text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary">
                    <Download aria-hidden="true" size={18}/>Download
                </a>
            </div>
            {infoOpen && <dl className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1.5 rounded-lg bg-slate-50 p-2.5 text-xs">
                <div className="min-w-0"><dt className="text-slate-500">File</dt><dd className="truncate font-semibold text-slate-700" title={file.filename}>{file.filename}</dd></div>
                <div><dt className="text-slate-500">Size</dt><dd className="font-semibold text-slate-700">{file.fileSize != null ? formatFileSize(file.fileSize) : '—'}</dd></div>
                <div><dt className="text-slate-500">Type</dt><dd className="font-semibold text-slate-700">{extension}</dd></div>
                <div><dt className="text-slate-500">Status</dt><dd className="font-semibold text-emerald-700">Complete</dd></div>
                {file.meta && <div className="col-span-2"><dt className="text-slate-500">Details</dt><dd className="font-semibold text-slate-700">{file.meta}</dd></div>}
            </dl>}
            <div className="my-3 h-px bg-slate-200"/>
            <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">Open with</p>
            <div className="mt-2 grid gap-1">
                {relatedTools.slice(0, 4).map(related => <Link key={related.id} href={related.route} onClick={() => setOpen(false)} className="flex min-h-10 items-center gap-2.5 rounded-lg px-1.5 text-sm font-medium text-slate-700 transition-colors hover:bg-brand-soft hover:text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary">
                    <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-brand-secondary text-white"><ToolIcon icon={related.icon} size={16}/></span>
                    <span className="truncate">{related.name}</span>
                </Link>)}
                <Link href={allAppsRoute} onClick={() => setOpen(false)} className="flex min-h-10 items-center gap-2.5 rounded-lg px-1.5 text-sm font-medium text-slate-700 transition-colors hover:bg-brand-soft hover:text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary">
                    <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-slate-100 text-slate-600"><LayoutGrid aria-hidden="true" size={16}/></span>
                    <span className="truncate">More apps</span>
                </Link>
            </div>
            {onRemove && <>
                <div className="my-3 h-px bg-slate-200"/>
                <button type="button" onClick={() => { setOpen(false); onRemove(); }} className="flex min-h-10 w-full items-center gap-2.5 rounded-lg px-1.5 text-left text-sm font-semibold text-red-600 transition-colors hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600">
                    <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-red-50 text-red-600"><Trash2 aria-hidden="true" size={16}/></span>
                    Remove from list
                </button>
            </>}
        </PopoverContent>
    </Popover>;
}
