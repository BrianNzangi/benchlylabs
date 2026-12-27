import type {PropsWithChildren, ReactNode} from 'react';
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from '@/components/ui/select';
import {cn} from '@/lib/utils';

export function ToolSettingsSection({title, description, className, children}: PropsWithChildren<{title: string; description?: string; className?: string}>) {
    return <section className={cn('rounded-xl border bg-white p-4 sm:p-5', className)}>
        <h2 className="font-semibold text-brand-heading">{title}</h2>
        {description && <p className="mt-1 text-sm leading-6 text-slate-500">{description}</p>}
        <div className="mt-3">{children}</div>
    </section>;
}

export type ToolOption = {
    value: string;
    label: string;
    description?: string;
    icon?: ReactNode;
    disabled?: boolean;
    ariaLabel?: string;
};

type ToolOptionCardsProps = {
    label: string;
    name: string;
    value: string;
    options: ToolOption[];
    onChange: (value: string) => void;
    columns?: 1 | 2 | 3 | 4;
    disabled?: boolean;
    hideLabel?: boolean;
    variant?: 'cards' | 'radio';
};

export function ToolOptionCards({label, name, value, options, onChange, columns = 3, disabled = false, hideLabel = false, variant = 'cards'}: ToolOptionCardsProps) {
    const grid = {1: 'grid-cols-1', 2: 'grid-cols-2', 3: 'grid-cols-3', 4: 'grid-cols-2 sm:grid-cols-4'}[columns];

    return <fieldset disabled={disabled} className="min-w-0">
        <legend className={hideLabel ? 'sr-only' : 'font-medium text-slate-800'}>{label}</legend>
        <div className={cn('mt-2 grid gap-2.5', grid)}>
            {options.map(option => {
                const active = option.value === value;

                return <label key={option.value} aria-label={option.ariaLabel} className={cn(
                    'relative flex cursor-pointer rounded-lg border text-sm transition-colors',
                    'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand-secondary',
                    variant === 'radio' ? 'items-start gap-3 bg-white px-4 py-3' : 'flex-col p-3',
                    active ? (variant === 'radio' ? 'border-brand-secondary ring-2 ring-brand-secondary/20' : 'border-brand-secondary bg-brand-soft text-brand-ink') : 'border-slate-200 bg-white hover:border-slate-300',
                    option.disabled && 'cursor-not-allowed opacity-50',
                )}>
                    <input type="radio" name={name} value={option.value} checked={active} disabled={option.disabled} onChange={() => onChange(option.value)} className="sr-only"/>
                    {variant === 'radio' ? <>
                        <span aria-hidden="true" className={cn('mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border-2 transition-colors', active ? 'border-brand-secondary' : 'border-slate-400')}>
                            {active && <span className="size-2.5 rounded-full bg-brand-secondary"/>}
                        </span>
                        <span className="min-w-0">
                            <span className="flex items-center gap-1.5 font-semibold text-brand-heading">{option.icon}{option.label}</span>
                            {option.description && <span className="mt-0.5 block text-sm leading-5 text-slate-500">{option.description}</span>}
                        </span>
                    </> : <>
                        <span className="flex items-center gap-1.5 font-semibold">{option.icon}{option.label}</span>
                        {option.description && <span className="mt-1 text-slate-500">{option.description}</span>}
                    </>}
                </label>;
            })}
        </div>
    </fieldset>;
}

export function ToolField({label, htmlFor, help, className, children, hideLabel = false}: PropsWithChildren<{label: string; htmlFor?: string; help?: ReactNode; className?: string; hideLabel?: boolean}>) {
    return <div className={className}>
        <label htmlFor={htmlFor} className={hideLabel ? 'sr-only' : 'font-medium text-slate-800'}>{label}</label>
        <div className="mt-2">{children}</div>
        {help && <p className="mt-1 text-sm text-slate-500">{help}</p>}
    </div>;
}

export function ToolSelectField({label, id, value, onValueChange, options, help, disabled = false, className, hideLabel = false}: {
    label: string;
    id: string;
    value: string;
    onValueChange: (value: string) => void;
    options: {value: string; label: ReactNode}[];
    help?: ReactNode;
    disabled?: boolean;
    className?: string;
    hideLabel?: boolean;
}) {
    return <ToolField label={label} htmlFor={id} help={help} className={className} hideLabel={hideLabel}>
        <Select value={value} onValueChange={onValueChange} disabled={disabled}>
            <SelectTrigger id={id} aria-label={label}><SelectValue/></SelectTrigger>
            <SelectContent>{options.map(option => <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>)}</SelectContent>
        </Select>
    </ToolField>;
}

const noticeTones = {
    brand: 'border-brand-secondary/30 bg-brand-soft text-brand-ink',
    emerald: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    amber: 'border-amber-200 bg-amber-50 text-amber-800',
    red: 'border-red-200 bg-red-50 text-red-700',
};

export function ToolInlineNotice({tone = 'brand', icon, children, className}: PropsWithChildren<{tone?: keyof typeof noticeTones; icon?: ReactNode; className?: string}>) {
    return <div role={tone === 'red' ? 'alert' : undefined} className={cn('flex gap-3 rounded-lg border p-4 text-sm leading-6', noticeTones[tone], className)}>
        {icon && <span aria-hidden="true" className="shrink-0">{icon}</span>}
        <div className="min-w-0">{children}</div>
    </div>;
}

const summaryTones = {
    brand: 'bg-brand-soft text-brand-ink',
    amber: 'bg-amber-50 text-amber-800',
    red: 'bg-red-50 text-red-700',
};

export function ToolSummaryLine({tone = 'brand', children}: PropsWithChildren<{tone?: keyof typeof summaryTones}>) {
    return <p role="status" aria-live="polite" className={cn('rounded-lg p-3 text-sm font-medium', summaryTones[tone])}>{children}</p>;
}
