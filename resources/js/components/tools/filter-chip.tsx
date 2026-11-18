import type {ReactNode} from 'react';
import {cn} from '@/lib/utils';

export function FilterChip({active, onClick, icon, children}: {active: boolean; onClick: () => void; icon?: ReactNode; children: string}) {
    return <button
        type="button"
        aria-pressed={active}
        onClick={onClick}
        className={cn('inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full border px-4 text-sm font-semibold transition', active ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white' : 'bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50')}
    >
        {icon}
        {children}
    </button>;
}
