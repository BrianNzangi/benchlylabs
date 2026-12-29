import type {ButtonHTMLAttributes, PropsWithChildren, ReactNode} from 'react';
import {ToolIconTile} from '@/components/tools/tool-icon';
import {cn} from '@/lib/utils';

type ToolSidebarProps = PropsWithChildren<{
    title: string;
    description?: string;
    empty?: boolean;
    emptyTitle?: string;
    emptyDescription?: string;
    icon: string;
    iconUrl?: string | null;
    iconBackground?: string;
    actions: ReactNode;
    footer?: ReactNode;
    settingsDisabled?: boolean;
    className?: string;
}>;

export function ToolSidebar({title, description, empty = false, emptyTitle, emptyDescription, icon, iconUrl, iconBackground, actions, footer, settingsDisabled = false, className, children}: ToolSidebarProps) {
    const heading = title;
    const emptyHeading = emptyTitle ?? 'Add a PDF to start';
    const fallbackDescription = description ?? `${title} works on PDF files.`;
    const body = empty ? emptyDescription ?? `${fallbackDescription} Your settings appear here once a file is in.` : description;

    return <aside id="tool-sidebar" aria-label={`${title} controls`} className={cn('flex w-full min-w-0 flex-col border-b bg-white lg:sticky lg:top-12 lg:h-[calc(100vh-3rem)] lg:border-b-0 lg:border-r', className)}>
        <div className={cn('relative w-full min-w-0 shrink-0 p-4', !empty && 'after:absolute after:inset-x-4 after:bottom-0 after:h-px after:bg-slate-200')}>
            <div className="flex items-start gap-3">
                <ToolIconTile icon={icon} iconUrl={iconUrl} background={iconBackground} size={21} className="size-11"/>
                <div className="min-w-0">
                    <h2 className="text-lg font-bold text-brand-heading">{heading}</h2>
                </div>
            </div>
            <div className="mt-4 grid w-full min-w-0 gap-2">{actions}</div>
            {empty && <div className="mt-3 space-y-1">
                <p className="text-base font-semibold text-brand-heading">{emptyHeading}</p>
                {body && <p className="text-sm leading-6 text-slate-600">{body}</p>}
            </div>}
        </div>

        {children && <fieldset disabled={settingsDisabled} className={cn('tool-sidebar-scroll min-h-0 w-full min-w-0 flex-1 space-y-5 p-4 lg:overflow-y-auto lg:overscroll-contain', settingsDisabled && 'opacity-60')}>{children}</fieldset>}

        {footer && <div className="mt-auto w-full min-w-0 shrink-0 border-t px-4 py-3 text-xs leading-5 text-slate-500">{footer}</div>}
    </aside>;
}

export function ToolSidebarPrimaryButton({className, type = 'submit', ...props}: ButtonHTMLAttributes<HTMLButtonElement>) {
    return <button type={type} className={cn('inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-secondary px-4 text-base font-semibold text-white shadow-sm transition-colors hover:bg-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:cursor-not-allowed disabled:opacity-40', className)} {...props}/>;
}

export function ToolSidebarSecondaryButton({className, type = 'button', ...props}: ButtonHTMLAttributes<HTMLButtonElement>) {
    return <button type={type} className={cn('inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg border bg-white px-4 text-base font-semibold text-brand-ink transition-colors hover:border-brand-secondary hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:cursor-not-allowed disabled:opacity-40', className)} {...props}/>;
}

export function ToolSidebarSection({title, description, className, children}: PropsWithChildren<{title: string; description?: string; className?: string}>) {
    return <section className={cn('border-t border-slate-200 pt-5 first:border-t-0 first:pt-0', className)}>
        <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-brand-ink">{title}</h3>
        {description && <p className="mt-1 text-sm leading-6 text-slate-600">{description}</p>}
        <div className="mt-3">{children}</div>
    </section>;
}

export function ToolSidebarFileSummary({filename, children}: PropsWithChildren<{filename: string}>) {
    return <div className="min-w-0 rounded-lg bg-(--background) px-3 py-2">
        <p className="truncate text-sm font-semibold text-brand-strong" title={filename}>{filename}</p>
        {children && <p className="mt-0.5 text-xs leading-5 text-slate-500">{children}</p>}
    </div>;
}
