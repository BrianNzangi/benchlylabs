import type {ReactNode} from 'react';
import {AlertTriangle, CheckCircle2, Download, FileText} from 'lucide-react';
import {formatFileSize} from '@/lib/format-file-size';

export type ResultMetric = {label: string; value: string};

type FileResultProps = {
    title: string;
    tone?: 'success' | 'warning';
    icon?: ReactNode;
    filename?: string | null;
    size?: number | null;
    metrics?: ResultMetric[];
    downloadUrl?: string | null;
    downloadLabel?: string;
    onDownload?: () => void;
    note?: ReactNode;
    actions?: ReactNode;
    children?: ReactNode;
};

/** @deprecated Use ToolResultSummary inside ToolProgressDialog for completed operations. */
export function FileResult({title, tone = 'success', icon, filename, size, metrics = [], downloadUrl, downloadLabel = 'Download', onDownload, note, actions, children}: FileResultProps) {
    const success = tone === 'success';

    return <section aria-live="polite" className={`rounded-xl border p-6 text-center ${success ? 'border-emerald-200 bg-emerald-50' : 'border-amber-200 bg-amber-50'}`}>
        {icon ?? (success ? <CheckCircle2 className="mx-auto text-emerald-600" size={44}/> : <AlertTriangle className="mx-auto text-amber-600" size={44}/>)}
        <h2 className="mt-3 text-2xl font-bold">{title}</h2>
        {filename ? <div className={`mx-auto mt-4 max-w-md rounded-lg border bg-white p-4 text-left ${success ? 'border-emerald-200' : 'border-amber-200'}`}>
            <p className="truncate font-semibold">{filename}</p>
            {size != null && <p className="text-sm text-slate-500">{formatFileSize(size)}</p>}
            {metrics.length > 0 && <dl className="mt-2 grid grid-cols-2 gap-3 text-sm">{metrics.map(metric => <div key={metric.label}><dt className="text-slate-500">{metric.label}</dt><dd className="font-semibold">{metric.value}</dd></div>)}</dl>}
        </div> : metrics.length > 0 && <div className="mx-auto mt-5 grid max-w-xl gap-3 sm:grid-cols-3">{metrics.map(metric => <div key={metric.label}><span className="text-sm text-slate-500">{metric.label}</span><strong className="block">{metric.value}</strong></div>)}</div>}
        {downloadUrl && <a href={downloadUrl} onClick={onDownload} className="mt-6 inline-flex items-center gap-2 rounded-lg bg-brand-secondary px-6 py-3 font-semibold text-white hover:bg-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary"><Download size={18}/>{downloadLabel}</a>}
        {children}
        {note && <p className="mt-3 text-xs text-slate-500">{note}</p>}
        {actions}
    </section>;
}

export type MultiResultFile = {
    id: string;
    filename: string;
    fileSize?: number | null;
    meta?: string;
    downloadUrl: string;
};

type FileMultiResultProps = {
    title: string;
    summary: string;
    files: MultiResultFile[];
    downloadAllUrl?: string | null;
    downloadAllLabel?: string;
    onDownloadAll?: () => void;
    note?: ReactNode;
    actions?: ReactNode;
    children?: ReactNode;
};

/** @deprecated Use ToolResultSummary inside ToolProgressDialog for multi-file outputs. */
export function FileMultiResult({title, summary, files, downloadAllUrl, downloadAllLabel = 'Download all', onDownloadAll, note, actions, children}: FileMultiResultProps) {
    return <section aria-live="polite" className="rounded-xl border border-emerald-200 bg-emerald-50 p-6">
        <CheckCircle2 className="mx-auto text-emerald-600" size={44}/>
        <h2 className="mt-3 text-center text-2xl font-bold">{title}</h2>
        <p className="mt-2 text-center text-sm text-slate-600">{summary}</p>
        {files.length === 1 && !downloadAllUrl
            ? <div className="mt-5 flex justify-center"><a href={files[0].downloadUrl} onClick={onDownloadAll} className="inline-flex items-center gap-2 rounded-lg bg-brand-secondary px-6 py-3 font-semibold text-white hover:bg-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary"><Download aria-hidden="true" size={18}/>{downloadAllLabel}</a></div>
            : downloadAllUrl && <div className="mt-5 flex justify-center"><a href={downloadAllUrl} onClick={onDownloadAll} className="inline-flex items-center gap-2 rounded-lg bg-brand-secondary px-6 py-3 font-semibold text-white hover:bg-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary"><Download aria-hidden="true" size={18}/>{downloadAllLabel}</a></div>}
        {files.length > 1 && <ul className="mx-auto mt-5 max-h-72 max-w-2xl space-y-2 overflow-auto">{files.map(file => <li key={file.id} className="flex flex-wrap items-center gap-3 rounded-lg bg-white p-3 sm:flex-nowrap">
            <FileText aria-hidden="true" size={18}/>
            <span className="min-w-0 flex-1 basis-[calc(100%-2rem)] truncate sm:basis-auto">{file.filename}</span>
            {file.fileSize != null && <span className="whitespace-nowrap text-sm text-slate-500">{formatFileSize(file.fileSize)}</span>}
            {file.meta && <span className="whitespace-nowrap text-sm text-slate-500">{file.meta}</span>}
            <a href={file.downloadUrl} className="rounded-sm text-sm font-semibold text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary">Download</a>
        </li>)}</ul>}
        {children}
        {note && <p className="mt-4 text-center text-xs text-slate-500">{note}</p>}
        {actions}
    </section>;
}
