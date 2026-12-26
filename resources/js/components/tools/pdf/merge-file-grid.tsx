import {Plus} from '@/components/icons';
import {MergeFileCard} from '@/components/tools/pdf/merge-file-card';
import {formatFileSize} from '@/lib/format-file-size';

type Props = {
    files: File[];
    disabled: boolean;
    maxFiles: number;
    maxFileSizeBytes: number;
    onAdd: () => void;
    onMove: (from: number, to: number) => void;
    onRemove: (index: number) => void;
};

export function MergeFileGrid({files, disabled, maxFiles, maxFileSizeBytes, onAdd, onMove, onRemove}: Props) {
    return <ol aria-label="Merge order" className="flex flex-wrap items-start justify-start gap-4">
        {files.map((file, index) => <MergeFileCard key={`${file.name}-${file.size}-${file.lastModified}-${index}`} file={file} index={index} total={files.length} disabled={disabled} onMove={onMove} onRemove={onRemove}/>)}
        {files.length < maxFiles && <li className="w-[148px] shrink-0">
            <button type="button" onClick={onAdd} disabled={disabled} className="flex h-[194px] w-full flex-col items-center justify-center gap-1.5 rounded-lg border-2 border-dashed border-slate-300 bg-(--surface)/70 px-3 text-center text-slate-500 transition-colors hover:border-brand-secondary hover:text-brand-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:pointer-events-none disabled:opacity-40">
                <Plus aria-hidden="true" size={20}/>
                <span className="text-xs font-semibold">Add files</span>
                <span className="text-[10px] text-slate-400">PDF up to {formatFileSize(maxFileSizeBytes)}</span>
            </button>
        </li>}
    </ol>;
}
