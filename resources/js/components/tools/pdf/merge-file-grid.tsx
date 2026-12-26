import {Plus} from '@/components/icons';
import {MergeFileCard} from '@/components/tools/pdf/merge-file-card';
import {formatNoteFileSize} from '@/lib/format-file-size';

type Props = {
    files: File[];
    disabled: boolean;
    maxFiles: number;
    maxFileSizeBytes: number;
    selectedIndices: number[];
    cardWidth: number;
    onSelect: (index: number) => void;
    onAdd: () => void;
    onMove: (from: number, to: number) => void;
    onRemove: (index: number) => void;
};

export function MergeFileGrid({files, disabled, maxFiles, maxFileSizeBytes, selectedIndices, cardWidth, onSelect, onAdd, onMove, onRemove}: Props) {
    return <ol aria-label="Merge order" className="flex flex-wrap items-start justify-start gap-4">
        {files.map((file, index) => <MergeFileCard
            key={`${file.name}-${file.size}-${file.lastModified}-${index}`}
            file={file}
            index={index}
            total={files.length}
            disabled={disabled}
            selected={selectedIndices.includes(index)}
            cardWidth={cardWidth}
            onSelect={onSelect}
            onMove={onMove}
            onRemove={onRemove}
        />)}
        {files.length < maxFiles && <li className="shrink-0" style={{width: cardWidth}}>
            <button type="button" onClick={onAdd} disabled={disabled} style={{height: Math.round(cardWidth * 1.31)}} className="flex w-full flex-col items-center justify-center gap-1.5 rounded-lg border-2 border-dashed border-slate-300 bg-(--surface)/70 px-3 text-center text-slate-500 transition-colors hover:border-brand-secondary hover:text-brand-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:pointer-events-none disabled:opacity-40">
                <Plus aria-hidden="true" size={20}/>
                <span className="text-xs font-semibold">Add files</span>
                <span className="text-[10px] text-slate-400">PDF up to {formatNoteFileSize(maxFileSizeBytes)}</span>
            </button>
        </li>}
    </ol>;
}
