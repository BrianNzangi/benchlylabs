import type {IconComponent} from '@/components/icons';

export function MetricCard({label, value, note, icon: Icon}: {label: string; value: string; note: string; icon: IconComponent}) {
    return <article className="rounded-xl border bg-white p-5">
        <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-medium text-slate-600">{label}</p>
            <Icon aria-hidden="true" size={18} className="text-slate-400"/>
        </div>
        <p className="mt-3 text-2xl font-bold tracking-tight text-brand-strong">{value}</p>
        <p className="mt-1 text-xs leading-5 text-slate-500">{note}</p>
    </article>;
}
