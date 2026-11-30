import {ChevronDown, ChevronUp, GripVertical, Trash2} from '@/components/icons';
import {formatFileSize} from '@/lib/format-file-size';

export type SelectedFileItem = {
    id: string;
    name: string;
    size: number;
    detail?: string;
};

type Props = {
    items: SelectedFileItem[];
    ariaLabel: string;
    disabled: boolean;
    onMove: (from: number, to: number) => void;
    onRemove?: (index: number) => void;
    removeLabel?: (item: SelectedFileItem) => string;
};

export function SelectedFiles({items, ariaLabel, disabled, onMove, onRemove, removeLabel}: Props) {
    return <ol aria-label={ariaLabel} className="space-y-2">
        {items.map((item, index) => <li key={item.id} draggable={!disabled} onDragStart={event => event.dataTransfer.setData('text/plain', String(index))} onDragOver={event => event.preventDefault()} onDrop={event => {event.preventDefault(); onMove(Number(event.dataTransfer.getData('text/plain')), index);}} className="flex items-center gap-3 rounded-lg border bg-white p-3">
            <GripVertical className="shrink-0 text-slate-400" aria-hidden="true"/>
            <span aria-hidden="true" className="grid size-7 shrink-0 place-items-center rounded-full bg-brand-soft text-sm font-bold text-brand-ink">{index + 1}</span>
            <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{item.name}</p>
                <p className="text-xs text-slate-500">{formatFileSize(item.size)}{item.detail ? ` - ${item.detail}` : ''}</p>
            </div>
            <div className="flex gap-1">
                <button type="button" disabled={disabled || index === 0} onClick={() => onMove(index, index - 1)} aria-label={`Move ${item.name} up`} className="rounded p-2 hover:bg-slate-100 disabled:opacity-30"><ChevronUp size={18}/></button>
                <button type="button" disabled={disabled || index === items.length - 1} onClick={() => onMove(index, index + 1)} aria-label={`Move ${item.name} down`} className="rounded p-2 hover:bg-slate-100 disabled:opacity-30"><ChevronDown size={18}/></button>
                {onRemove && <button type="button" disabled={disabled} onClick={() => onRemove(index)} aria-label={removeLabel ? removeLabel(item) : `Remove ${item.name}`} className="rounded p-2 text-red-600 hover:bg-red-50 disabled:opacity-30"><Trash2 size={18}/></button>}
            </div>
        </li>)}
    </ol>;
}
