import {forwardRef, type ButtonHTMLAttributes, type PropsWithChildren, type ReactNode} from 'react';
import {cn} from '@/lib/utils';

export function ToolToolbar({children, className, scroll = true}: PropsWithChildren<{className?: string; scroll?: boolean}>) {
    return <div className={cn('flex w-full items-center gap-1.5', scroll ? 'overflow-x-auto' : 'overflow-visible', className)}>{children}</div>;
}

type ToolToolbarButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {icon: ReactNode};

export const ToolToolbarButton = forwardRef<HTMLButtonElement, ToolToolbarButtonProps>(({icon, children, className, type = 'button', ...props}, ref) => (
    <button ref={ref} type={type} className={cn('inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg px-2 text-sm font-medium text-slate-700 transition-colors hover:text-brand-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:pointer-events-none disabled:opacity-40', className)} {...props}>
        {icon}
        {children}
    </button>
));
ToolToolbarButton.displayName = 'ToolToolbarButton';

export function ToolToolbarStat({children, className}: PropsWithChildren<{className?: string}>) {
    return <p className={cn('ml-auto shrink-0 whitespace-nowrap rounded-full bg-(--surface)/70 px-3 py-1.5 text-sm font-medium text-slate-500', className)}>{children}</p>;
}

export function ToolToolbarDivider() {
    return <span aria-hidden="true" className="mx-1 h-6 w-px shrink-0 bg-slate-300"/>;
}

type SegmentedOption = {
    value: string;
    label: string;
    icon?: ReactNode;
    disabled?: boolean;
};

export function ToolSegmentedControl({label, value, options, onChange}: {label: string; value: string; options: SegmentedOption[]; onChange: (value: string) => void}) {
    return <div role="group" aria-label={label} className="inline-flex shrink-0 items-center rounded-full border bg-white p-0.5">
        {options.map(option => {
            const active = option.value === value;

            return <button key={option.value} type="button" aria-pressed={active} disabled={option.disabled} onClick={() => onChange(option.value)} className={cn('inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:cursor-not-allowed disabled:opacity-40', active ? 'bg-(--background) text-brand-strong shadow-sm' : 'text-slate-500 hover:text-brand-secondary')}>
                {option.icon}
                {option.label}
            </button>;
        })}
    </div>;
}
