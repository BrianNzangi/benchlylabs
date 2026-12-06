import {FilePlus2, Trash2} from '@/components/icons';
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

    return <div data-tool-upload tabIndex={-1} className={cn('mx-auto max-w-2xl space-y-4 outline-none', className)}>
        <section aria-busy={progress != null} className="rounded-xl border bg-white p-4 sm:p-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                {showPreview && <div className="relative mx-auto w-32 shrink-0 sm:mx-0">
                    <ToolFilePreview file={file} format={format} rotation={rotation}/>
                    {overlay && <span className="absolute inset-x-1 bottom-1 rounded-md bg-slate-950/80 px-2 py-1 text-center text-[11px] font-semibold text-white">{overlay}</span>}
                </div>}
                <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold" title={filename}>{filename}</p>
                    <p className="mt-1 text-sm text-slate-500">
                        {format?.toUpperCase() ?? 'File'} · {formatFileSize(size)}
                        {pages != null && <> · {pages} {pages === 1 ? 'page' : 'pages'}</>}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                        <label className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg border bg-white px-3 text-sm font-semibold text-brand-ink transition-colors hover:bg-brand-soft focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-brand-secondary">
                            <FilePlus2 aria-hidden="true" size={15}/>Replace file
                            <input type="file" accept={accept} disabled={disabled} className="sr-only" onChange={event => {
                                const replacement = event.target.files?.[0];
                                if (replacement) {
                                    onReplace(replacement);
                                }
                                event.currentTarget.value = '';
                            }}/>
                        </label>
                        <button type="button" onClick={onRemove} disabled={disabled} className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 disabled:pointer-events-none disabled:opacity-40">
                            <Trash2 aria-hidden="true" size={15}/>Remove
                        </button>
                    </div>
                </div>
            </div>

            {progress != null && <Progress value={progress} className="mt-4 w-full">
                <ProgressLabel>Upload progress</ProgressLabel>
                <ProgressValue/>
            </Progress>}

            {inspection && <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 rounded-lg bg-(--background) px-3 py-2 text-sm text-slate-600">
                {inspection.pageCount != null && <span><strong className="font-semibold text-brand-strong">{inspection.pageCount}</strong> {inspection.pageCount === 1 ? 'page' : 'pages'}</span>}
                <span><strong className="font-semibold text-brand-strong">{formatFileSize(inspection.fileSize)}</strong></span>
                <span className="truncate text-slate-500" title={inspection.filename}>{inspection.filename}</span>
            </div>}
        </section>

        {children}
    </div>;
}
