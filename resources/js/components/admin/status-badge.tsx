import type {ReactNode} from 'react';

export type StatusTone = 'green' | 'blue' | 'slate' | 'amber' | 'rose';

const tones: Record<StatusTone, string> = {
    green: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    blue: 'bg-brand-soft text-brand-ink ring-brand-secondary/30',
    slate: 'bg-slate-100 text-slate-700 ring-slate-200',
    amber: 'bg-amber-50 text-amber-700 ring-amber-200',
    rose: 'bg-rose-50 text-rose-700 ring-rose-200',
};

export function StatusBadge({children, tone = 'slate'}: {children: ReactNode; tone?: StatusTone}) {
    return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${tones[tone]}`}>{children}</span>;
}
