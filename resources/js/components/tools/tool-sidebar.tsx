import type {ButtonHTMLAttributes, PropsWithChildren, ReactNode} from 'react';
import {ToolIcon} from '@/components/tools/tool-icon';
import {cn} from '@/lib/utils';

type ToolSidebarProps = PropsWithChildren<{
    title: string;
    description?: string;
    icon: string;
    actions: ReactNode;
    footer?: ReactNode;
    settingsDisabled?: boolean;
    className?: string;
}>;

export function ToolSidebar({title, description, icon, actions, footer, settingsDisabled = false, className, children}: ToolSidebarProps) {
    return <aside aria-label={`${title} controls`} className={cn('flex min-w-0 flex-col border-b bg-white lg:sticky lg:top-12 lg:h-[calc(100vh-3rem)] lg:border-b-0 lg:border-r', className)}>
        <div className="shrink-0 border-b p-4">
            <div className="flex items-start gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand-ink"><ToolIcon icon={icon} size={20}/></span>
                <div className="min-w-0">
                    <h2 className="text-base font-bold text-brand-heading">{title}</h2>
                    {description && <p className="mt-0.5 text-xs leading-5 text-slate-500">{description}</p>}
                </div>
            </div>
            <div className="mt-4 grid gap-2">{actions}</div>
        </div>

        {children && <fieldset disabled={settingsDisabled} className={cn('min-h-0 flex-1 space-y-5 p-4 lg:overflow-y-auto lg:overscroll-contain', settingsDisabled && 'opacity-60')}>{children}</fieldset>}

        {footer && <div className="mt-auto shrink-0 border-t px-4 py-3 text-[11px] leading-5 text-slate-500">{footer}</div>}
    </aside>;
}

export function ToolSidebarPrimaryButton({className, type = 'submit', ...props}: ButtonHTMLAttributes<HTMLButtonElement>) {
    return <button type={type} className={cn('inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-secondary px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:cursor-not-allowed disabled:opacity-40', className)} {...props}/>;
}

export function ToolSidebarSecondaryButton({className, type = 'button', ...props}: ButtonHTMLAttributes<HTMLButtonElement>) {
    return <button type={type} className={cn('inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg border bg-white px-4 text-sm font-semibold text-brand-ink transition-colors hover:border-brand-secondary hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:cursor-not-allowed disabled:opacity-40', className)} {...props}/>;
}

export function ToolSidebarSection({title, description, className, children}: PropsWithChildren<{title: string; description?: string; className?: string}>) {
    return <section className={cn('border-t border-slate-200 pt-5 first:border-t-0 first:pt-0', className)}>
        <h3 className="text-[11px] font-bold uppercase tracking-[0.14em] text-brand-ink">{title}</h3>
        {description && <p className="mt-1 text-xs leading-5 text-slate-500">{description}</p>}
        <div className="mt-3">{children}</div>
    </section>;
}

export function ToolSidebarFileSummary({filename, children}: PropsWithChildren<{filename: string}>) {
    return <div className="rounded-lg bg-(--background) px-3 py-2">
        <p className="truncate text-xs font-semibold text-brand-strong" title={filename}>{filename}</p>
        {children && <p className="mt-0.5 text-[11px] leading-4 text-slate-500">{children}</p>}
    </div>;
}
