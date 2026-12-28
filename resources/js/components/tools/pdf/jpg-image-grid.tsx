import {ChevronLeft, ChevronRight, ImagePlus, X} from '@/components/icons';
import {useState} from 'react';
import {formatFileSize} from '@/lib/format-file-size';
import {cn} from '@/lib/utils';

export type JpgGridItem = {
    id: string;
    name: string;
    fileSize: number;
    previewUrl?: string | null;
    width?: number | null;
    height?: number | null;
    detail?: string;
};

type Props = {
    items: JpgGridItem[];
    disabled?: boolean;
    onMove: (from: number, to: number) => void;
    onRemove?: (index: number) => void;
    onAdd?: () => void;
    addLabel?: string;
};

export function JpgImageGrid({items, disabled = false, onMove, onRemove, onAdd, addLabel = 'Add more images'}: Props) {
    return <ul className="flex flex-wrap gap-3">
        {items.map((item, index) => <JpgImageCard
            key={item.id}
            item={item}
            index={index}
            total={items.length}
            disabled={disabled}
            onMove={onMove}
            onRemove={onRemove}
        />)}
        {onAdd && <li className="w-36 shrink-0">
            <button type="button" onClick={onAdd} disabled={disabled} className="flex h-[188px] w-full flex-col items-center justify-center gap-1.5 rounded-lg border-2 border-dashed border-slate-300 bg-white p-3 text-center text-xs font-semibold text-slate-500 transition-colors hover:border-brand-secondary hover:text-brand-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:pointer-events-none disabled:opacity-40">
                <ImagePlus aria-hidden="true" size={20}/>
                {addLabel}
            </button>
        </li>}
    </ul>;
}

function JpgImageCard({item, index, total, disabled, onMove, onRemove}: {item: JpgGridItem; index: number; total: number; disabled: boolean; onMove: (from: number, to: number) => void; onRemove?: (index: number) => void}) {
    const [dragging, setDragging] = useState(false);
    const [measured, setMeasured] = useState<{width: number; height: number} | null>(null);
    const dimensions = item.width && item.height ? `${item.width} × ${item.height}` : measured ? `${measured.width} × ${measured.height}` : item.detail ?? null;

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
        className={cn('group flex w-36 shrink-0 flex-col', dragging && 'opacity-60')}
    >
        <div className={cn('relative overflow-hidden rounded-lg border bg-white p-1.5 shadow-sm transition', dragging && 'ring-2 ring-brand-secondary')}>
            <div className="paper-surface grid aspect-[3/4] place-items-center overflow-hidden rounded-md border border-slate-200 bg-slate-50">
                {item.previewUrl
                    ? <img src={item.previewUrl} alt={`Preview of ${item.name}`} loading="lazy" onLoad={event => setMeasured({width: event.currentTarget.naturalWidth, height: event.currentTarget.naturalHeight})} className="h-full w-full object-contain"/>
                    : <span className="grid place-items-center gap-1 text-center text-slate-400"><ImagePlus aria-hidden="true" size={20}/><span className="text-[10px] font-semibold uppercase tracking-wide">{item.detail ?? 'Image'}</span></span>}
            </div>
            {onRemove && <button type="button" disabled={disabled} onClick={() => onRemove(index)} aria-label={`Remove ${item.name}`} className="absolute right-2 top-2 grid size-6 place-items-center rounded-md bg-(--surface)/95 text-slate-500 shadow-sm transition-colors hover:text-red-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:pointer-events-none disabled:opacity-40">
                <X aria-hidden="true" size={13}/>
            </button>}
        </div>

        <div className="mt-2 flex min-w-0 items-center gap-1.5">
            <span className="grid size-5 shrink-0 place-items-center rounded-full bg-slate-900 text-[10px] font-bold text-white">{index + 1}</span>
            <p className="min-w-0 truncate text-[11px] font-medium text-slate-600" title={item.name}>{item.name}</p>
        </div>

        <div className="mt-1 flex items-center justify-center gap-1 text-[10px] text-slate-400">
            <button type="button" disabled={disabled || index === 0} onClick={() => onMove(index, index - 1)} aria-label={`Move ${item.name} earlier`} className="grid size-5 place-items-center rounded text-slate-400 transition-colors hover:text-brand-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:pointer-events-none disabled:opacity-30">
                <ChevronLeft aria-hidden="true" size={13}/>
            </button>
            <span>{formatFileSize(item.fileSize)}{dimensions ? ` · ${dimensions}` : ''}</span>
            <button type="button" disabled={disabled || index === total - 1} onClick={() => onMove(index, index + 1)} aria-label={`Move ${item.name} later`} className="grid size-5 place-items-center rounded text-slate-400 transition-colors hover:text-brand-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:pointer-events-none disabled:opacity-30">
                <ChevronRight aria-hidden="true" size={13}/>
            </button>
        </div>
    </li>;
}
