import {AlertTriangle, CheckCircle2, Download, FileText} from 'lucide-react';
import type {MouseEvent, ReactNode} from 'react';
import {formatFileSize} from '@/lib/format-file-size';

export type ToolResultMetric = {label: string; value: string};

export type ToolResultFile = {
    id: string;
    filename: string;
    fileSize?: number | null;
    meta?: string;
    downloadUrl: string;
};

type Props = {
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
    onDownload?: (event: MouseEvent<HTMLAnchorElement>) => void;
    actions?: ReactNode;
    note?: ReactNode;
};

/**
 * Shared success surface used inside the tool dialogs. The page itself never
 * renders a result card; every completed operation stays in the modal.
 */
export function ToolResultSummary({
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
    onDownload,
    actions,
    note,
}: Props) {
    const success = tone === 'success';
    const hasFileDetails = Boolean(filename) || size != null || metrics.length > 0 || files.length > 0;
    const primaryUrl = downloadAllUrl ?? downloadUrl;

    return <div data-tool-result className="text-center">
        <span className={`mx-auto grid size-14 place-items-center rounded-full ${success ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-700'}`}>
            {success ? <CheckCircle2 aria-hidden="true" size={30}/> : <AlertTriangle aria-hidden="true" size={30}/>}
        </span>
        <p className={`mt-4 text-[11px] font-bold uppercase tracking-wide ${success ? 'text-emerald-700' : 'text-amber-700'}`}>{success ? 'Complete' : 'No reduction'}</p>
        <h2 id="tool-progress-title" className="mt-1 text-2xl font-bold tracking-tight text-brand-heading">{title}</h2>
        {summary && <p id="tool-progress-description" className="mt-1 text-sm leading-6 text-slate-500">{summary}</p>}

        {hasFileDetails && <div className={`mt-5 rounded-xl border p-4 text-left ${success ? 'border-emerald-200 bg-emerald-50/70' : 'border-amber-200 bg-amber-50/70'}`}>
            {filename && <div className="min-w-0">
                <p className="text-xs font-medium text-slate-500">File</p>
                <p className="truncate font-semibold" title={filename}>{filename}</p>
                {size != null && <p className="text-sm text-slate-500">{formatFileSize(size)}</p>}
            </div>}
            {!filename && size != null && <div>
                <p className="text-xs font-medium text-slate-500">Size</p>
                <p className="font-semibold">{formatFileSize(size)}</p>
            </div>}
            {metrics.length > 0 && <dl className={`grid grid-cols-2 gap-3 text-sm ${filename || size != null ? 'mt-3' : ''}`}>
                {metrics.map(metric => <div key={metric.label}>
                    <dt className="text-slate-500">{metric.label}</dt>
                    <dd className="font-semibold">{metric.value}</dd>
                </div>)}
            </dl>}
            {files.length > 0 && <ul className={`space-y-2 ${filename || size != null || metrics.length > 0 ? 'mt-3' : ''}`}>
                {files.map(file => <li key={file.id} className="flex flex-wrap items-center gap-3 rounded-lg border bg-white p-3 sm:flex-nowrap">
                    <FileText aria-hidden="true" size={17} className="shrink-0 text-slate-500"/>
                    <span className="min-w-0 flex-1 basis-[calc(100%-2rem)] truncate sm:basis-auto" title={file.filename}>{file.filename}</span>
                    {file.fileSize != null && <span className="whitespace-nowrap text-sm text-slate-500">{formatFileSize(file.fileSize)}</span>}
                    {file.meta && <span className="whitespace-nowrap text-sm text-slate-500">{file.meta}</span>}
                    <a href={file.downloadUrl} className="rounded-sm text-sm font-semibold text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary">Download</a>
                </li>)}
            </ul>}
            {expiresAt && <p className="mt-3 text-xs leading-5 text-slate-500">Private link · expires {new Date(expiresAt).toLocaleString()}</p>}
        </div>}

        {primaryUrl && <a href={primaryUrl} data-result-primary onClick={onDownload} className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-secondary px-5 font-semibold text-white transition-colors hover:bg-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary">
            <Download aria-hidden="true" size={17}/>{downloadAllUrl ? downloadAllLabel : downloadLabel}
        </a>}

        {actions}

        {note && <p className="mt-3 text-xs leading-5 text-slate-500">{note}</p>}
        <p className="mt-3 text-xs leading-5 text-slate-400">Private link · files are deleted after {ttlMinutes} minutes.</p>
    </div>;
}
