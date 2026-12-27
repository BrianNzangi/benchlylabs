import {Link} from '@inertiajs/react';
import {Slot} from '@radix-ui/react-slot';
import {forwardRef, useState, type ButtonHTMLAttributes, type CSSProperties, type ReactNode} from 'react';
import {MoreHorizontal, type IconComponent} from '@/components/icons';
import {Popover, PopoverContent, PopoverTrigger} from '@/components/ui/popover';
import {cn} from '@/lib/utils';

export {AdminPageHeader} from '@/components/admin/admin-page-header';

export type AdminTone = 'neutral' | 'blue' | 'green' | 'violet' | 'amber' | 'red';

const chartColors: Record<AdminTone, string> = {
    neutral: 'var(--admin-text-muted)',
    blue: 'var(--admin-chart-info)',
    green: 'var(--admin-chart-success)',
    violet: 'var(--admin-chart-violet)',
    amber: 'var(--admin-chart-warning)',
    red: 'var(--admin-chart-danger)',
};

type AdminButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
    asChild?: boolean;
    variant?: 'primary' | 'outline' | 'ghost' | 'danger';
    size?: 'md' | 'sm' | 'icon';
};

export const AdminButton = forwardRef<HTMLButtonElement, AdminButtonProps>(function AdminButton({asChild = false, type = 'button', variant = 'primary', size = 'md', className, ...props}, ref) {
    const Component = asChild ? Slot : 'button';
    const variants = {
        primary: 'bg-[var(--admin-primary)] text-[var(--admin-primary-text)] shadow-xs hover:bg-[var(--admin-primary-hover)]',
        outline: 'border border-[var(--admin-border-strong)] bg-[var(--admin-panel)] text-[var(--admin-text)] shadow-xs hover:bg-[var(--admin-panel-hover)]',
        ghost: 'text-[var(--admin-text-secondary)] hover:bg-[var(--admin-panel-hover)] hover:text-[var(--admin-text)]',
        danger: 'bg-[#b42318] text-white hover:bg-[#941f15]',
    };
    const sizes = {
        md: 'h-9 px-3 py-1.5 text-[13px] font-medium',
        sm: 'h-8 px-2.5 py-1 text-xs font-medium',
        icon: 'size-9 p-0 text-[13px] font-medium',
    };

    return <Component
        ref={ref}
        {...(asChild ? {} : {type})}
        className={cn(
            'inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg leading-none transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--admin-focus)] disabled:pointer-events-none disabled:opacity-50',
            variants[variant],
            sizes[size],
            className,
        )}
        {...props}
    />;
});

export function AdminNotice({status, error, className}: {status?: string | null; error?: string | null; className?: string}) {
    if (!status && !error) {
        return null;
    }

    return <div className={cn('grid gap-2', className)}>
        {status && <p role="status" data-tone="green" className="rounded-lg border border-[var(--admin-tone-border)] bg-[var(--admin-tone-bg)] px-3.5 py-2.5 text-[13px] font-medium text-[var(--admin-tone-text)]">{status}</p>}
        {error && <p role="alert" data-tone="red" className="rounded-lg border border-[var(--admin-tone-border)] bg-[var(--admin-tone-bg)] px-3.5 py-2.5 text-[13px] font-medium text-[var(--admin-tone-text)]">{error}</p>}
    </div>;
}

export function SummaryCard({label, value, note, icon: Icon, tone = 'neutral', badge, visual, footer, className}: {
    label: string;
    value: ReactNode;
    note?: ReactNode;
    icon?: IconComponent;
    tone?: AdminTone;
    badge?: ReactNode;
    visual?: ReactNode;
    footer?: ReactNode;
    className?: string;
}) {
    return <article className={cn('admin-summary-card', className)} data-tone={tone}>
        <div className="flex min-w-0 items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
                {Icon && <span className="admin-icon-tile" data-tone={tone}><Icon aria-hidden="true" size={15}/></span>}
                <p className="truncate text-xs font-medium text-[var(--admin-text-secondary)]">{label}</p>
            </div>
            {badge}
        </div>
        <div className="mt-3 flex items-end justify-between gap-3">
            <p className="min-w-0 truncate text-2xl font-semibold leading-none tracking-[-0.02em] tabular-nums text-[var(--admin-text)]">{value}</p>
            {visual && <div className="hidden shrink-0 sm:block">{visual}</div>}
        </div>
        {note && <p className="mt-1.5 text-[11px] leading-4 text-[var(--admin-text-muted)]">{note}</p>}
        {footer && <div className="mt-auto pt-3"><div className="admin-rule mb-2.5"/><div className="text-[11px] leading-4 text-[var(--admin-text-muted)]">{footer}</div></div>}
    </article>;
}

export function SummaryStrip({children, columns = 4, className}: {children: ReactNode; columns?: 2 | 3 | 4; className?: string}) {
    const layouts = {
        2: 'sm:grid-cols-2',
        3: 'sm:grid-cols-2 lg:grid-cols-3',
        4: 'sm:grid-cols-2 xl:grid-cols-4',
    };

    return <div className={cn('grid gap-3', layouts[columns], className)}>{children}</div>;
}

export function SectionCard({title, description, actions, children, className, bodyClassName, headingId}: {
    title?: ReactNode;
    description?: ReactNode;
    actions?: ReactNode;
    children: ReactNode;
    className?: string;
    bodyClassName?: string;
    headingId?: string;
}) {
    return <section className={cn('admin-panel min-w-0 overflow-hidden', className)} aria-labelledby={headingId}>
        {(title || actions) && <header className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--admin-border)] px-4 py-3.5 sm:px-5">
            <div className="min-w-0">
                {title && <h2 id={headingId} className="text-sm font-semibold tracking-[-0.01em] text-[var(--admin-text)]">{title}</h2>}
                {description && <p className="mt-0.5 max-w-2xl text-xs leading-5 text-[var(--admin-text-muted)]">{description}</p>}
            </div>
            {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
        </header>}
        <div className={bodyClassName}>{children}</div>
    </section>;
}

export function paginationLabel(label: string): string {
    return label.replace('&laquo;', '‹').replace('&raquo;', '›');
}

export function AdminPagination({links, summary, label = 'Pagination'}: {
    links: {url: string | null; label: string; active: boolean}[];
    summary?: ReactNode;
    label?: string;
}) {
    const hasPages = links.some(link => link.url !== null && !link.active);

    if (!hasPages) {
        return summary ? <div className="border-t border-[var(--admin-border)] px-4 py-2.5 text-xs text-[var(--admin-text-muted)] sm:px-5">{summary}</div> : null;
    }

    return <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--admin-border)] px-4 py-2.5 sm:px-5">
        {summary ? <p className="text-xs text-[var(--admin-text-muted)]">{summary}</p> : <span/>}
        <nav aria-label={label}>
            <ul className="flex flex-wrap items-center gap-1">
                {links.map((link, index) => {
                    const text = paginationLabel(link.label);

                    return <li key={`${link.label}-${index}`}>
                        {link.url
                            ? <Link
                                href={link.url}
                                preserveScroll
                                aria-current={link.active ? 'page' : undefined}
                                className={cn(
                                    'grid h-8 min-w-8 place-items-center rounded-md border px-2 text-xs font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--admin-focus)]',
                                    link.active
                                        ? 'border-[var(--admin-primary)] bg-[var(--admin-primary)] text-[var(--admin-primary-text)]'
                                        : 'border-[var(--admin-border)] bg-[var(--admin-panel)] text-[var(--admin-text-secondary)] hover:bg-[var(--admin-panel-hover)] hover:text-[var(--admin-text)]',
                                )}
                            >{text}</Link>
                            : <span aria-disabled="true" className="grid h-8 min-w-8 place-items-center rounded-md border border-[var(--admin-border)] px-2 text-xs text-[var(--admin-text-faint)]">{text}</span>}
                    </li>;
                })}
            </ul>
        </nav>
    </div>;
}

export type RowAction = {
    label: string;
    icon?: IconComponent;
    href?: string;
    external?: boolean;
    onClick?: () => void;
    tone?: 'default' | 'danger';
    disabled?: boolean;
};

export function RowActions({actions, label = 'Actions'}: {actions: RowAction[]; label?: string}) {
    const [open, setOpen] = useState(false);

    if (actions.length === 0) {
        return null;
    }

    return <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
            <button type="button" aria-label={label} className="grid size-8 place-items-center rounded-lg text-[var(--admin-text-muted)] transition hover:bg-[var(--admin-panel-hover)] hover:text-[var(--admin-text)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--admin-focus)] data-[state=open]:bg-[var(--admin-panel-hover)] data-[state=open]:text-[var(--admin-text)]">
                <MoreHorizontal aria-hidden="true" size={17}/>
            </button>
        </PopoverTrigger>
        <PopoverContent align="end" sideOffset={4} className="admin-shell w-48 rounded-lg border border-[var(--admin-border)] bg-[var(--admin-panel)] p-1 shadow-[var(--admin-shadow-pop)] outline-none">
            {actions.map(action => {
                const Icon = action.icon;
                const classes = cn(
                    'flex min-h-8 w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs font-medium outline-none transition focus:bg-[var(--admin-panel-hover)] disabled:pointer-events-none disabled:opacity-40',
                    action.tone === 'danger'
                        ? 'text-[var(--admin-tone-text)] hover:bg-[var(--admin-tone-bg)] focus:bg-[var(--admin-tone-bg)]'
                        : 'text-[var(--admin-text-secondary)] hover:bg-[var(--admin-panel-hover)] hover:text-[var(--admin-text)]',
                );
                const content = <>{Icon && <Icon aria-hidden="true" size={15}/>}<span className="truncate">{action.label}</span></>;

                if (action.href && action.external) {
                    return <a key={action.label} href={action.href} target="_blank" rel="noreferrer" className={classes} data-tone={action.tone === 'danger' ? 'red' : undefined} onClick={() => setOpen(false)}>{content}</a>;
                }

                if (action.href) {
                    return <Link key={action.label} href={action.href} className={classes} data-tone={action.tone === 'danger' ? 'red' : undefined} onClick={() => setOpen(false)}>{content}</Link>;
                }

                return <button key={action.label} type="button" disabled={action.disabled} className={classes} data-tone={action.tone === 'danger' ? 'red' : undefined} onClick={() => {setOpen(false); action.onClick?.();}}>{content}</button>;
            })}
        </PopoverContent>
    </Popover>;
}

export function IdentityCell({name, meta, href, preserveScroll = false, initials, icon: Icon, tone = 'neutral', className}: {
    name: ReactNode;
    meta?: ReactNode;
    href?: string;
    preserveScroll?: boolean;
    initials?: string;
    icon?: IconComponent;
    tone?: AdminTone;
    className?: string;
}) {
    const fallback = typeof name === 'string'
        ? name.split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0]).join('').toUpperCase()
        : '';

    return <div className={cn('flex min-w-0 items-center gap-2.5', className)}>
        <span data-tone={tone} className="grid size-7 shrink-0 place-items-center rounded-lg border border-[var(--admin-tone-border)] bg-[var(--admin-tone-bg)] text-[10px] font-bold uppercase tracking-wide text-[var(--admin-tone-text)]">
            {Icon ? <Icon aria-hidden="true" size={14}/> : (initials ?? fallback)}
        </span>
        <div className="min-w-0">
            {href
                ? <Link href={href} preserveScroll={preserveScroll} className="block truncate text-[13px] font-medium text-[var(--admin-text)] hover:text-[var(--admin-accent)]" title={typeof name === 'string' ? name : undefined}>{name}</Link>
                : <p className="truncate text-[13px] font-medium text-[var(--admin-text)]">{name}</p>}
            {meta && <p className="mt-0.5 truncate text-[11px] leading-4 text-[var(--admin-text-muted)]">{meta}</p>}
        </div>
    </div>;
}

export function AdminEmptyState({icon: Icon, title, description, action, className}: {
    icon?: IconComponent;
    title: string;
    description?: ReactNode;
    action?: ReactNode;
    className?: string;
}) {
    return <div className={cn('grid justify-items-center gap-2 px-4 py-12 text-center', className)}>
        {Icon && <span className="grid size-10 place-items-center rounded-xl bg-[var(--admin-panel-muted)] text-[var(--admin-text-faint)]"><Icon aria-hidden="true" size={20}/></span>}
        <p className="text-sm font-semibold text-[var(--admin-text)]">{title}</p>
        {description && <p className="max-w-md text-xs leading-5 text-[var(--admin-text-muted)]">{description}</p>}
        {action}
    </div>;
}

export function MiniBars({values, tone = 'blue', className}: {values: number[]; tone?: AdminTone; className?: string}) {
    const max = Math.max(1, ...values);

    return <div aria-hidden="true" className={cn('flex h-7 w-20 items-end gap-0.5', className)}>
        {values.map((value, index) => <span
            key={index}
            className="min-h-0.5 flex-1 rounded-[2px] opacity-80"
            style={{height: `${Math.max(8, (value / max) * 100)}%`, backgroundColor: chartColors[tone]}}
        />)}
    </div>;
}

export function AdminMeter({value, max = 100, tone = 'blue', className}: {value: number; max?: number; tone?: AdminTone; className?: string}) {
    const percent = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;

    return <span className={cn('admin-meter', className)} aria-hidden="true">
        <span style={{width: `${percent}%`, backgroundColor: chartColors[tone]}}/>
    </span>;
}

export function toneStyle(tone: AdminTone, property: 'background' | 'border' | 'color'): CSSProperties {
    const map = {
        background: {neutral: 'var(--admin-panel-muted)', blue: 'var(--admin-chart-info)', green: 'var(--admin-chart-success)', violet: 'var(--admin-chart-violet)', amber: 'var(--admin-chart-warning)', red: 'var(--admin-chart-danger)'},
        border: {neutral: 'var(--admin-border)', blue: 'var(--admin-chart-info)', green: 'var(--admin-chart-success)', violet: 'var(--admin-chart-violet)', amber: 'var(--admin-chart-warning)', red: 'var(--admin-chart-danger)'},
        color: {neutral: 'var(--admin-text-muted)', blue: 'var(--admin-chart-info)', green: 'var(--admin-chart-success)', violet: 'var(--admin-chart-violet)', amber: 'var(--admin-chart-warning)', red: 'var(--admin-chart-danger)'},
    };

    return {[property]: map[property][tone]};
}
