import {AlertTriangle, CheckCircle2, Download, FileText} from '@/components/icons';
import type {MouseEvent, ReactNode} from 'react';
import {ToolFeedbackCard} from '@/components/tools/tool-feedback-card';
import {ToolShareCard} from '@/components/tools/tool-share-card';
import {formatFileSize} from '@/lib/format-file-size';
import {cn} from '@/lib/utils';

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
    actions?: ReactNode;
    note?: ReactNode;
};

function extensionOf(filename: string): string {
    const parts = filename.split('.');
    const extension = parts.length > 1 ? parts.pop() : null;

    return extension ? extension.toUpperCase() : 'FILE';
}

function savingsLabel(savedBytes?: number | null, savedPercent?: number | null): string | null {
    if (savedBytes == null || savedPercent == null) {
        return null;
    }

    const percent = Number.isInteger(savedPercent) ? String(savedPercent) : savedPercent.toFixed(1);

    return `${percent}% · ${formatFileSize(savedBytes)} saved`;
}

export function ToolResultWorkspace({
    toolId,
    tone = 'success',
    title,
    summary,
    filename,
    size,
    metrics = [],
    files = [],
    downloadUrl,
    downloadLabel = 'Download file',
    downloadAllUrl,
    downloadAllLabel = 'Download all',
    expiresAt,
    ttlMinutes,
    savedBytes,
    savedPercent,
    onDownload,
    actions,
    note,
}: Props) {
    const success = tone === 'success';
    const StatusIcon = success ? CheckCircle2 : AlertTriangle;
    const statusLabel = success ? 'Complete' : 'No reduction';
    const statusTone = success ? 'text-emerald-700' : 'text-amber-700';
    const primaryUrl = downloadAllUrl ?? downloadUrl;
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
    const savings = success ? savingsLabel(savedBytes, savedPercent) : null;
    const fileCount = resultFiles.length;

    return <div data-tool-result className="mx-auto w-full max-w-5xl text-left">
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
            <div className="order-2 space-y-4 lg:order-1">
                {fileCount > 0 && <section aria-labelledby="tool-result-files-heading" className="overflow-hidden rounded-xl border bg-white">
                    <header className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3">
                        <h2 id="tool-result-files-heading" className={cn('inline-flex items-center gap-2 text-sm font-semibold', statusTone)}>
                            <StatusIcon aria-hidden="true" size={17}/>{statusLabel}
                        </h2>
                        <span className="text-sm text-slate-500">{fileCount} {fileCount === 1 ? 'file' : 'files'}</span>
                    </header>

                    <ul className="divide-y">
                        {resultFiles.map(file => <li key={file.id} className="flex flex-wrap items-center gap-3 px-4 py-3 sm:flex-nowrap">
                            <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand-ink"><FileText aria-hidden="true" size={20}/></span>
                            <div className="min-w-0 flex-1">
                                <p className="truncate font-semibold text-brand-strong" title={file.filename}>{file.filename}</p>
                                <p className="mt-0.5 text-xs text-slate-500">{extensionOf(file.filename)}{file.meta ? ` · ${file.meta}` : ''}</p>
                            </div>
                            {savings && <span className="whitespace-nowrap text-xs font-semibold text-emerald-700">-{savings}</span>}
                            {file.fileSize != null && <span className="whitespace-nowrap text-sm text-slate-500">{formatFileSize(file.fileSize)}</span>}
                            <span className={cn('inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold', statusTone)}>
                                <span className={cn('size-1.5 rounded-full', success ? 'bg-emerald-600' : 'bg-amber-600')} aria-hidden="true"/>{statusLabel}
                            </span>
                            {file.downloadUrl && <a href={file.downloadUrl} className="rounded-sm text-sm font-semibold text-brand-ink underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary">Download</a>}
                        </li>)}
                    </ul>

                    <footer className="border-t px-4 py-2 text-xs text-slate-500">{fileCount} {fileCount === 1 ? 'file' : 'files'} · Private links expire automatically</footer>
                </section>}

                <ToolFeedbackCard toolId={toolId}/>
            </div>

            <aside className="order-1 space-y-4 lg:order-2">
                <section aria-labelledby="tool-result-download-heading" className="rounded-xl border bg-white p-4 sm:p-5">
                    <p className={cn('inline-flex items-center gap-2 text-sm font-semibold', statusTone)}>
                        <StatusIcon aria-hidden="true" size={16}/>{success ? 'Ready to download' : 'No reduction'}
                    </p>
                    <h2 id="tool-result-download-heading" data-result-heading tabIndex={-1} className="mt-1 text-xl font-bold tracking-tight text-brand-heading outline-none">{title}</h2>
                    {summary && <p className="mt-1 text-sm leading-6 text-slate-500">{summary}</p>}

                    {primaryUrl && <a href={primaryUrl} data-result-primary onClick={onDownload} className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-secondary px-5 font-semibold text-white transition-colors hover:bg-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary">
                        <Download aria-hidden="true" size={17}/>{downloadAllUrl ? downloadAllLabel : downloadLabel}
                    </a>}

                    {actions && <div className="mt-4">{actions}</div>}

                    {metrics.length > 0 && <dl className="mt-4 grid grid-cols-2 gap-3 border-t pt-4 text-sm">
                        {metrics.map(metric => <div key={metric.label}>
                            <dt className="text-xs font-medium text-slate-500">{metric.label}</dt>
                            <dd className="font-semibold text-brand-strong">{metric.value}</dd>
                        </div>)}
                    </dl>}

                    {expiresAt && <p className="mt-4 text-xs leading-5 text-slate-500">Private link · expires {new Date(expiresAt).toLocaleString()}</p>}
                    {note && <p className="mt-3 text-xs leading-5 text-slate-500">{note}</p>}
                    <p className="mt-3 text-xs leading-5 text-slate-400">Private link · files are deleted after {ttlMinutes} minutes.</p>
                </section>

                <ToolShareCard/>
            </aside>
        </div>
    </div>;
}
