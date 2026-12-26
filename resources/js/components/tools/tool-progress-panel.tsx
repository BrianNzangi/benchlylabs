import {Download, FileText, LoaderCircleIcon, X} from '@/components/icons';
import {useEffect, useRef, useState, type MouseEvent, type ReactNode} from 'react';
import {ToolResultWorkspace, type ToolResultFile, type ToolResultMetric} from '@/components/tools/tool-result-workspace';
import {Progress, ProgressLabel, ProgressValue} from '@/components/ui/progress';
import {cn} from '@/lib/utils';
import type {Tool} from '@/types';

export type ToolProgressResult = {
    tone?: 'success' | 'warning';
    title?: string;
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
    originalSize?: number | null;
    resultSize?: number | null;
    savedBytes?: number | null;
    savedPercent?: number | null;
    note?: ReactNode;
};

export type ToolProgressItem = {
    name: string;
    meta?: string;
};

type Props = {
    open: boolean;
    /** Tool registry id used to record feedback, e.g. "compress-pdf". */
    toolId: string;
    /** Short label used while the tool is working, e.g. "Compressing PDF". */
    label: string;
    /** Kept for page compatibility; processing is shown as compact file rows. */
    steps?: {title: string}[];
    stage: 'idle' | 'uploading' | 'processing';
    progress: number | null;
    summary: string;
    items?: ToolProgressItem[];
    result: ToolProgressResult | null;
    errors: string[];
    ttlMinutes: number;
    onClose: () => void;
    onDownload?: (event: MouseEvent<HTMLAnchorElement>) => void;
    onKeepEditing?: () => void;
    relatedTools?: Tool[];
    /** Extra actions rendered under the success surface, such as FileWorkflowActions. */
    actions?: ReactNode;
    /** Hide the progress surface for success-only panels. */
    showSteps?: boolean;
    readyTitle?: string;
    errorTitle?: string;
};

/**
 * Inline processing and result surface. It renders inside the persistent tool
 * workspace instead of replacing the sidebar or opening a modal.
 */
export function ToolProgressPanel({
    open,
    toolId,
    label,
    stage,
    progress,
    summary,
    items = [],
    result,
    errors,
    ttlMinutes,
    onClose,
    onDownload,
    onKeepEditing,
    relatedTools = [],
    actions,
    readyTitle = 'Your file is ready',
    errorTitle = 'The file could not be processed',
}: Props) {
    const panel = useRef<HTMLElement>(null);
    const backButton = useRef<HTMLButtonElement>(null);
    const [errorDismissed, setErrorDismissed] = useState(false);
    const processing = stage === 'uploading' || stage === 'processing';
    const ready = Boolean(result);
    const hasError = errors.length > 0 && !ready && !processing;
    const rowCount = items.length || 1;
    const statusLabel = hasError ? 'Needs attention' : processing ? stage === 'uploading' ? 'Uploading…' : 'Processing…' : 'Waiting';

    useEffect(() => {
        setErrorDismissed(false);
    }, [errors, open]);

    useEffect(() => {
        if (!open) {
            return;
        }

        panel.current?.scrollIntoView({behavior: 'smooth', block: 'nearest'});
    }, [open]);

    useEffect(() => {
        if (!open) {
            return;
        }

        if (ready) {
            const heading = panel.current?.querySelector<HTMLElement>('[data-tool-result] [data-result-heading]');
            heading?.focus();
        } else if (hasError) {
            backButton.current?.focus();
        }
    }, [hasError, open, ready]);

    if (!open) {
        return null;
    }

    return <section ref={panel} data-tool-progress aria-live="polite" className="w-full">
        {ready && result ? <ToolResultWorkspace
            toolId={toolId}
            tone={result.tone}
            title={result.title ?? readyTitle}
            summary={result.summary ?? summary}
            filename={result.filename}
            size={result.size}
            metrics={result.metrics}
            files={result.files}
            downloadUrl={result.downloadUrl}
            downloadLabel={result.downloadLabel}
            downloadAllUrl={result.downloadAllUrl}
            downloadAllLabel={result.downloadAllLabel}
            expiresAt={result.expiresAt}
            originalSize={result.originalSize}
            resultSize={result.resultSize}
            savedBytes={result.savedBytes}
            savedPercent={result.savedPercent}
            ttlMinutes={ttlMinutes}
            onDownload={onDownload}
            onKeepEditing={onKeepEditing}
            onNewTask={onClose}
            onDeleteFiles={onClose}
            relatedTools={relatedTools}
            actions={actions}
            note={result.note}
        /> : <>
            {hasError && !errorDismissed && <div role="alert" className="mx-auto mb-4 max-w-4xl rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                <div className="flex items-start gap-3">
                    <div className="min-w-0 flex-1">
                        <p className="font-semibold">{errorTitle}.</p>
                        <ul className="mt-1 list-disc space-y-1 pl-5">{errors.map(error => <li key={error}>{error}</li>)}</ul>
                    </div>
                    <button type="button" onClick={() => setErrorDismissed(true)} aria-label="Dismiss error" className="grid size-8 shrink-0 place-items-center rounded-lg text-red-700 transition-colors hover:bg-red-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600">
                        <X aria-hidden="true" size={16}/>
                    </button>
                </div>
            </div>}
            <div className="mx-auto max-w-4xl overflow-hidden rounded-xl border bg-white shadow-sm">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b px-4 py-3">
                    <p className="text-sm font-semibold text-brand-heading">{label}</p>
                    <p className="text-xs text-slate-500">{summary}</p>
                </div>

                <ul className="divide-y">
                    {items.length > 0 ? items.map((item, index) => <li key={`${item.name}-${index}`} className="flex items-center gap-3 px-4 py-3">
                        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand-ink"><FileText aria-hidden="true" size={17}/></span>
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold text-brand-strong" title={item.name}>{item.name}</p>
                            <p className="mt-0.5 truncate text-xs text-slate-500">{[item.meta, hasError ? null : statusLabel].filter(Boolean).join(' · ')}</p>
                        </div>
                        {!hasError && <LoaderCircleIcon aria-hidden="true" size={17} className="shrink-0 animate-spin text-brand-secondary"/>}
                        {!hasError && <button type="button" disabled className="hidden min-h-8 shrink-0 items-center gap-1.5 rounded-lg border bg-white px-3 text-xs font-semibold text-slate-400 sm:inline-flex">
                            <Download aria-hidden="true" size={13}/>Download
                        </button>}
                    </li>) : <li className="flex items-center gap-3 px-4 py-3">
                        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand-ink"><FileText aria-hidden="true" size={17}/></span>
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold text-brand-strong">{summary}</p>
                            {!hasError && <p className="mt-0.5 text-xs text-slate-500">{statusLabel}</p>}
                        </div>
                        {!hasError && <LoaderCircleIcon aria-hidden="true" size={17} className="shrink-0 animate-spin text-brand-secondary"/>}
                    </li>}
                </ul>

                {stage === 'uploading' && progress != null && <div className="border-t px-4 py-3">
                    <Progress value={progress} className="w-full">
                        <ProgressLabel>Upload progress</ProgressLabel>
                        <ProgressValue/>
                    </Progress>
                </div>}

                {hasError && <div className="border-t px-4 py-3">
                    <button ref={backButton} type="button" onClick={onClose} className="inline-flex min-h-9 items-center justify-center rounded-lg border bg-white px-4 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary">Back to the file</button>
                </div>}

                {!hasError && <footer className={cn('flex items-center justify-between border-t px-4 py-2.5 text-xs text-slate-500', ready && 'text-emerald-700')}>
                    <span>{rowCount} {rowCount === 1 ? 'file' : 'files'} · {ready ? rowCount : 0} done</span>
                    <span>{processing ? 'In progress' : 'Queued'}</span>
                </footer>}
            </div>
        </>}
    </section>;
}
