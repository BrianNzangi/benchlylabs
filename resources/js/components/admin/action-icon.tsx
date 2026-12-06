import {Link} from '@inertiajs/react';
import type {IconComponent} from '@/components/icons';

export function ActionIcon({label, icon: Icon, href, external = false, onClick, tone = 'default'}: {
    label: string;
    icon: IconComponent;
    href?: string;
    external?: boolean;
    onClick?: () => void;
    tone?: 'default' | 'danger';
}) {
    const classes = `grid size-8 place-items-center rounded-lg transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary ${tone === 'danger' ? 'text-slate-500 hover:bg-rose-50 hover:text-rose-700' : 'text-slate-500 hover:bg-slate-100 hover:text-brand-strong'}`;
    const icon = <Icon aria-hidden="true" size={16}/>;
    const control = href
        ? external
            ? <a href={href} target="_blank" rel="noreferrer" aria-label={label} title={label} className={classes}>{icon}</a>
            : <Link href={href} aria-label={label} title={label} className={classes}>{icon}</Link>
        : <button type="button" onClick={onClick} aria-label={label} title={label} className={classes}>{icon}</button>;

    return <span className="group relative inline-flex">
        {control}
        <span role="tooltip" className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-1 -translate-x-1/2 whitespace-nowrap rounded-md bg-slate-900 px-2 py-1 text-[11px] font-semibold text-white opacity-0 shadow-lg transition group-hover:opacity-100 group-focus-within:opacity-100">{label}</span>
    </span>;
}
