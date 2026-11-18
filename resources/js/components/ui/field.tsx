import type {PropsWithChildren} from 'react';
import {cn} from '@/lib/utils';

type FieldProps = PropsWithChildren<{label?: string; htmlFor?: string; error?: string; hint?: string; className?: string}>;

export function Field({label, htmlFor, error, hint, className, children}: FieldProps) {
    return <div className={cn('grid gap-1.5', className)}>
        {label && <label htmlFor={htmlFor} className="text-sm font-semibold text-slate-700">{label}</label>}
        {children}
        {error ? <p role="alert" className="text-sm font-medium text-rose-700">{error}</p> : hint ? <p className="text-xs text-slate-500">{hint}</p> : null}
    </div>;
}
