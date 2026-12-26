import {FilePlus2, FileText, Trash2} from '@/components/icons';
import type {PropsWithChildren, ReactNode} from 'react';
import {Progress, ProgressLabel, ProgressValue} from '@/components/ui/progress';
import {FileDropZone} from '@/components/tools/file-drop-zone';
import {ToolFilePreview} from '@/components/tools/tool-file-preview';
import {formatFileSize} from '@/lib/format-file-size';
import {cn} from '@/lib/utils';

export type ToolFileInspection = {
    filename: string;
    pageCount?: number | null;
    fileSize: number;
};

type Props = PropsWithChildren<{
    file: File | null;
    format: string | null;
    accept: string;
    disabled?: boolean;
    inspection?: ToolFileInspection | null;
    onChoose: (files: File[]) => void;
    onReplace: (file: File) => void;
    onRemove: () => void;
    progress?: number | null;
    rotation?: number;
    overlay?: ReactNode;
    notes?: ReactNode;
    showPreview?: boolean;
    showActions?: boolean;
    className?: string;
}>;

/**
 * Upload → selected file → inspected summary surface used by the single-file
 * PDF tools. The page keeps ownership of the form and request logic.
 */
export function ToolSingleFileStage({
    file,
    format,
    accept,
    disabled = false,
    inspection = null,
    onChoose,
    onReplace,
    onRemove,
    progress = null,
    rotation = 0,
    overlay,
    notes,
    showPreview = true,
    showActions = true,
    className,
    children,
}: Props) {
    if (!file && !inspection) {
        return <div data-tool-upload tabIndex={-1} className={cn('mx-auto max-w-2xl outline-none', className)}>
            <FileDropZone variant="hero" onFiles={onChoose} accept={accept} disabled={disabled} aria-label="Upload your file"/>
            {notes && <p className="mt-3 text-center text-xs text-slate-500">{notes}</p>}
            {children}
        </div>;
    }

    const filename = inspection?.filename ?? file?.name ?? 'Selected file';
    const pages = inspection?.pageCount;
    const size = inspection?.fileSize ?? file?.size ?? 0;

    return <div data-tool-upload tabIndex={-1} className={cn('space-y-4 outline-none', className)}>
        <section aria-busy={progress != null} className="flex items-center gap-3 rounded-xl border bg-white px-3 py-2.5 shadow-sm">
            {showPreview
                ? <div className="size-11 shrink-0 overflow-hidden rounded-lg border bg-slate-50"><ToolFilePreview file={file} format={format} rotation={rotation} className="rounded-none border-0"/></div>
                : <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand-ink"><FileText aria-hidden="true" size={18}/></span>}
            <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-brand-strong" title={filename}>{filename}</p>
                <p className="mt-0.5 truncate text-xs text-slate-500">
                    {format?.toUpperCase() ?? 'File'} · {formatFileSize(size)}
                    {pages != null && <> · {pages} {pages === 1 ? 'page' : 'pages'}</>}
                    {overlay && <> · {overlay}</>}
                </p>
            </div>
            {showActions && <div className="flex shrink-0 items-center gap-1.5">
                <label className="inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-lg border bg-white px-2.5 text-xs font-semibold text-brand-ink transition-colors hover:bg-brand-soft focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-brand-secondary">
                    <FilePlus2 aria-hidden="true" size={14}/>Replace
                    <input type="file" accept={accept} disabled={disabled} className="sr-only" onChange={event => {
                        const replacement = event.target.files?.[0];
                        if (replacement) {
                            onReplace(replacement);
                        }
                        event.currentTarget.value = '';
                    }}/>
                </label>
                <button type="button" onClick={onRemove} disabled={disabled} className="inline-flex min-h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold text-red-600 transition-colors hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 disabled:pointer-events-none disabled:opacity-40">
                    <Trash2 aria-hidden="true" size={14}/>Remove
                </button>
            </div>}
        </section>

        {progress != null && <Progress value={progress} className="w-full">
            <ProgressLabel>Upload progress</ProgressLabel>
            <ProgressValue/>
        </Progress>}

        {children}
    </div>;
}
