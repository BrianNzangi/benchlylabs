import {File, X} from '@/components/icons';

export function SelectedFile({name, metadata, onRemove, disabled = false}: {name: string; metadata?: string; onRemove?: () => void; disabled?: boolean}) {
    return <div role="status" aria-live="polite" className="flex min-w-0 items-center gap-3 rounded-lg border bg-slate-50 p-4"><File aria-hidden="true" className="shrink-0 text-brand-secondary" size={22}/><div className="min-w-0 flex-1"><p className="truncate font-semibold">{name}</p>{metadata && <p className="text-sm text-slate-500">{metadata}</p>}</div>{onRemove && <button type="button" onClick={onRemove} disabled={disabled} className="inline-flex min-h-10 items-center gap-1 rounded-lg border bg-white px-3 text-sm font-semibold disabled:opacity-50"><X size={15}/>Remove</button>}</div>;
}
