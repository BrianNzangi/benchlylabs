import {ChevronLeft, ChevronRight, GripVertical, X} from 'lucide-react';
import {useState} from 'react';
import {MergeFilePreview} from '@/components/tools/pdf/merge-file-preview';
import {cn} from '@/lib/utils';
import {formatFileSize} from '@/lib/format-file-size';

type Props = {
    file: File;
    index: number;
    total: number;
    disabled: boolean;
    onMove: (from: number, to: number) => void;
    onRemove: (index: number) => void;
};

export function MergeFileCard({file, index, total, disabled, onMove, onRemove}: Props) {
    const [dragging, setDragging] = useState(false);

    return <li
        draggable={!disabled}
        onDragStart={event => {
            event.dataTransfer.setData('text/plain', String(index));
            event.dataTransfer.effectAllowed = 'move';
            setDragging(true);
        }}
        onDragEnd={() => setDragging(false)}
        onDragOver={event => event.preventDefault()}
        onDrop={event => {
            event.preventDefault();
            const payload = event.dataTransfer.getData('text/plain');
            if (payload === '') {
                return;
            }
            const from = Number(payload);
            if (Number.isInteger(from) && from >= 0) {
                onMove(from, index);
            }
        }}
        className={cn('group flex w-full flex-col rounded-xl border bg-white p-3 shadow-sm transition sm:w-60', dragging && 'opacity-60 ring-2 ring-brand-secondary')}
    >
        <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-2.5 py-1 text-[11px] font-bold text-white">
                <GripVertical aria-hidden="true" size={12} className="-ml-0.5 opacity-60"/>
                {index + 1}
            </span>
            <button type="button" disabled={disabled} onClick={() => onRemove(index)} aria-label={`Remove ${file.name}`} className="grid size-7 place-items-center rounded-md text-slate-400 transition-colors hover:text-red-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:pointer-events-none disabled:opacity-40">
                <X aria-hidden="true" size={16}/>
            </button>
        </div>

        <div className="mt-2">
            <MergeFilePreview file={file}/>
        </div>

        <p className="mt-2 truncate rounded-md bg-brand-soft px-2 py-1 text-center text-xs font-semibold text-brand-ink" title={file.name}>{file.name}</p>
        <p className="mt-1 text-center text-[11px] text-slate-500">{formatFileSize(file.size)} · Position {index + 1} of {total}</p>

        <div className="mt-2 flex items-center justify-between gap-1">
            <button type="button" disabled={disabled || index === 0} onClick={() => onMove(index, index - 1)} aria-label={`Move ${file.name} earlier`} className="grid size-8 place-items-center rounded-md text-slate-500 transition-colors hover:text-brand-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:pointer-events-none disabled:opacity-30">
                <ChevronLeft aria-hidden="true" size={17}/>
            </button>
            <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Drag to reorder</span>
            <button type="button" disabled={disabled || index === total - 1} onClick={() => onMove(index, index + 1)} aria-label={`Move ${file.name} later`} className="grid size-8 place-items-center rounded-md text-slate-500 transition-colors hover:text-brand-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:pointer-events-none disabled:opacity-30">
                <ChevronRight aria-hidden="true" size={17}/>
            </button>
        </div>
    </li>;
}
