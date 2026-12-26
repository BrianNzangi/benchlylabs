import {AlertCircle, CheckCircle2, Download, PencilLine, RotateCcw, Trash2} from '@/components/icons';
import type {ToolProgressResult} from '@/components/tools/tool-progress-panel';
import type {Tool} from '@/types';
import type {MouseEvent} from 'react';

const resultTitles: Record<string, string> = {
    'merge-pdf': 'Merged into one PDF',
    'split-pdf': 'Split into separate PDFs',
    'compress-pdf': 'Compressed your PDF',
    'ocr-pdf': 'Made your PDF searchable',
    'pdf-to-jpg': 'Converted PDF to JPG',
    'jpg-to-pdf': 'Created your PDF',
    'rotate-pdf': 'Rotated your PDF',
    'extract-pdf-pages': 'Extracted your pages',
    'delete-pdf-pages': 'Removed pages from your PDF',
    'protect-pdf': 'Protected your PDF',
    'unlock-pdf': 'Unlocked your PDF',
    'pdf-to-word': 'Converted PDF to Word',
    'word-to-pdf': 'Converted Word to PDF',
    'pdf-page-numbers': 'Added page numbers',
    'pdf-watermark': 'Added your watermark',
};

export function ToolResultSidebar({
    toolId,
    result,
    ttlMinutes,
    onDownload,
    onKeepEditing,
    onNewTask,
    onDeleteFiles,
}: {
    tool?: Tool;
    toolId: string;
    result: ToolProgressResult;
    relatedTools?: Tool[];
    ttlMinutes: number;
    onDownload?: (event: MouseEvent<HTMLAnchorElement>) => void;
    onKeepEditing: () => void;
    onNewTask: () => void;
    onDeleteFiles: () => void;
}) {
    const title = result.title ?? resultTitles[toolId] ?? 'Your file is ready';
    const downloadUrl = result.downloadUrl ?? result.downloadAllUrl ?? null;
    const downloadLabel = result.downloadAllUrl ? (result.downloadAllLabel ?? 'Download all') : (result.downloadLabel ?? 'Download PDF');
    const retention = ttlMinutes === 60 ? 'about an hour' : `${ttlMinutes} minutes`;

    return <aside aria-label="Download options" className="flex min-w-0 flex-col border-b bg-white lg:sticky lg:top-12 lg:h-[calc(100vh-3rem)] lg:border-b-0 lg:border-r">
        <div className="relative shrink-0 p-4 after:absolute after:inset-x-4 after:bottom-0 after:h-px after:bg-slate-200">
            <div className="flex items-start gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-emerald-50 text-emerald-700"><CheckCircle2 aria-hidden="true" size={20}/></span>
                <div className="min-w-0 flex-1">
                    <h2 className="text-base font-bold text-brand-heading">{title}</h2>
                    {result.filename && <p className="mt-0.5 truncate text-xs font-medium text-slate-600" title={result.filename}>{result.filename}</p>}
                    <p className="mt-0.5 truncate text-[11px] text-slate-500">{result.summary}</p>
                </div>
            </div>

            <div className="mt-4 grid gap-2">
                {downloadUrl && <a href={downloadUrl} onClick={onDownload} className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-secondary px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary">
                    <Download aria-hidden="true" size={16}/>{downloadLabel}
                </a>}
                <button type="button" onClick={onKeepEditing} className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg border bg-white px-4 text-sm font-semibold text-brand-ink transition-colors hover:border-brand-secondary hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary">
                    <PencilLine aria-hidden="true" size={15}/>Keep editing
                </button>
                <button type="button" onClick={onNewTask} className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg border bg-white px-4 text-sm font-semibold text-brand-ink transition-colors hover:border-brand-secondary hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary">
                    <RotateCcw aria-hidden="true" size={15}/>New task
                </button>
                <button type="button" onClick={onDeleteFiles} className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg border border-red-200 bg-white px-4 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600">
                    <Trash2 aria-hidden="true" size={15}/>Delete my files
                </button>
            </div>
        </div>

        <div className="relative mt-auto flex shrink-0 items-start gap-2 px-4 py-3 text-[11px] leading-5 text-slate-500 before:absolute before:inset-x-4 before:top-0 before:h-px before:bg-slate-200">
            <AlertCircle aria-hidden="true" size={14} className="mt-0.5 shrink-0"/>
            <span>Files here are removed after {retention}. Download what you want to keep.</span>
        </div>
    </aside>;
}
