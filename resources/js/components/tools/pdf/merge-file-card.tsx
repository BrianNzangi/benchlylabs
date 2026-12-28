import {ChevronLeft, ChevronRight, X, ZoomIn} from '@/components/icons';
import {useState} from 'react';
import {MergeFilePreview} from '@/components/tools/pdf/merge-file-preview';
import {PdfDocumentPreview} from '@/components/tools/pdf/pdf-document-preview';
import {cn} from '@/lib/utils';
import {formatFileSize} from '@/lib/format-file-size';

type Props = {
    file: File;
    index: number;
    total: number;
    disabled: boolean;
    selected: boolean;
    cardWidth: number;
    onSelect: (index: number) => void;
    onMove: (from: number, to: number) => void;
    onRemove: (index: number) => void;
};

export function MergeFileCard({file, index, total, disabled, selected, cardWidth, onSelect, onMove, onRemove}: Props) {
    const [dragging, setDragging] = useState(false);
    const [previewOpen, setPreviewOpen] = useState(false);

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
        style={{width: cardWidth}}
        className={cn('group flex shrink-0 flex-col', dragging && 'opacity-60')}
    >
        <div className={cn('relative overflow-hidden rounded-lg border bg-white p-1.5 shadow-sm transition', dragging && 'ring-2 ring-brand-secondary', selected && 'border-brand-secondary ring-2 ring-brand-secondary/60 ring-offset-2')}>
            <button
                type="button"
                onClick={() => onSelect(index)}
                aria-pressed={selected}
                aria-label={`${selected ? 'Deselect' : 'Select'} ${file.name}`}
                className="block w-full rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary"
            >
                <MergeFilePreview file={file} width={Math.max(260, Math.round(cardWidth * 1.9))}/>
            </button>
            <button type="button" disabled={disabled} onClick={() => onRemove(index)} aria-label={`Remove ${file.name}`} className="absolute right-2 top-2 grid size-6 place-items-center rounded-md bg-(--surface)/95 text-slate-500 shadow-sm transition-colors hover:text-red-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:pointer-events-none disabled:opacity-40">
                <X aria-hidden="true" size={13}/>
            </button>
            <button type="button" onClick={() => setPreviewOpen(true)} aria-label={`Preview ${file.name}`} title={`Preview ${file.name}`} className="absolute bottom-2 right-2 grid size-8 place-items-center rounded-full border bg-(--surface)/95 text-slate-600 shadow-sm transition-colors hover:border-brand-secondary hover:text-brand-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary">
                <ZoomIn aria-hidden="true" size={15}/>
            </button>
        </div>
        {previewOpen && <PdfDocumentPreview file={file} onClose={() => setPreviewOpen(false)}/>}

        <div className="mt-2 flex min-w-0 items-center gap-1.5">
            <span className="grid size-5 shrink-0 place-items-center rounded-full bg-slate-900 text-[10px] font-bold text-white">{index + 1}</span>
            <p className="min-w-0 truncate text-[11px] font-medium text-slate-600" title={file.name}>{file.name}</p>
        </div>

        <div className="mt-1 flex items-center justify-center gap-1 text-[10px] text-slate-400">
            <button type="button" disabled={disabled || index === 0} onClick={() => onMove(index, index - 1)} aria-label={`Move ${file.name} earlier`} className="grid size-5 place-items-center rounded text-slate-400 transition-colors hover:text-brand-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:pointer-events-none disabled:opacity-30">
                <ChevronLeft aria-hidden="true" size={13}/>
            </button>
            <span>{formatFileSize(file.size)}</span>
            <button type="button" disabled={disabled || index === total - 1} onClick={() => onMove(index, index + 1)} aria-label={`Move ${file.name} later`} className="grid size-5 place-items-center rounded text-slate-400 transition-colors hover:text-brand-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:pointer-events-none disabled:opacity-30">
                <ChevronRight aria-hidden="true" size={13}/>
            </button>
        </div>
    </li>;
}
