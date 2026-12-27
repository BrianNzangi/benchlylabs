import {FileType2, LoaderCircleIcon, Trash2} from '@/components/icons';
import {formatFileSize} from '@/lib/format-file-size';

export type FromWordFileRow = {
    id: string;
    file: File | null;
    name: string;
    fileSize: number;
    characterCount?: number | null;
    uploading?: boolean;
};

export function FromWordFileTable({rows, disabled = false, uploading = false, onRemove}: {rows: FromWordFileRow[]; disabled?: boolean; uploading?: boolean; onRemove: (index: number) => void}) {
    return <section aria-label="Uploaded files" className="overflow-hidden rounded-xl border bg-white shadow-sm">
        <div className="overflow-x-auto">
            <div className="hidden min-w-[560px] grid-cols-[minmax(0,1fr)_100px_120px_140px_44px] items-center gap-3 border-b px-4 py-2 text-[11px] font-bold uppercase tracking-wide text-slate-400 sm:grid">
                <span>Name</span>
                <span>Size</span>
                <span>Characters</span>
                <span>Status</span>
                <span/>
            </div>
            <ul className="divide-y">
                {rows.map((row, index) => <li key={`${row.id}-${index}`} className="flex flex-wrap items-center gap-3 px-4 py-3 sm:grid sm:min-w-[560px] sm:grid-cols-[minmax(0,1fr)_100px_120px_140px_44px]">
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                        <span className="grid size-11 shrink-0 place-items-center rounded-lg border border-slate-200 bg-brand-soft text-brand-secondary">
                            <FileType2 aria-hidden="true" size={19}/>
                        </span>
                        <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-brand-strong" title={row.name}>{row.name}</p>
                            <p className={row.uploading || uploading ? 'mt-0.5 text-xs font-medium text-brand-ink' : 'mt-0.5 text-xs font-medium text-emerald-700'}>
                                {row.uploading || uploading ? 'Uploading…' : 'Uploaded'}
                            </p>
                        </div>
                    </div>
                    <span className="text-sm text-slate-500">{formatFileSize(row.fileSize)}</span>
                    <span className="text-sm text-slate-500">{row.characterCount != null ? row.characterCount.toLocaleString() : '—'}</span>
                    <span>
                        {row.characterCount != null
                            ? <span className="inline-flex items-center rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">Security checked</span>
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
            <span>Converted together as separate PDFs</span>
        </footer>
    </section>;
}
