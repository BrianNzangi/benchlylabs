import {Progress as ProgressPrimitive} from '@base-ui/react/progress';
import type {ComponentProps} from 'react';
import {cn} from '@/lib/utils';

export function Progress({className, children, ...props}: ComponentProps<typeof ProgressPrimitive.Root>) {
    return <ProgressPrimitive.Root className={cn('grid gap-2', className)} {...props}>
        {children && <div className="flex items-center justify-between gap-2">{children}</div>}
        <ProgressPrimitive.Track className="relative h-2 w-full overflow-hidden rounded-full bg-slate-200">
            <ProgressPrimitive.Indicator className="h-full rounded-full bg-brand-secondary transition-[width] duration-300 ease-out"/>
        </ProgressPrimitive.Track>
    </ProgressPrimitive.Root>;
}

export function ProgressLabel({className, ...props}: ComponentProps<typeof ProgressPrimitive.Label>) {
    return <ProgressPrimitive.Label className={cn('text-sm font-medium text-slate-700', className)} {...props}/>;
}

export function ProgressValue({className, children, ...props}: ComponentProps<typeof ProgressPrimitive.Value>) {
    return <ProgressPrimitive.Value className={cn('text-sm font-semibold tabular-nums text-slate-600', className)} {...props}>
        {children ?? ((_formatted, value) => `${Math.round(value ?? 0)}%`)}
    </ProgressPrimitive.Value>;
}

export const ProgressTrack = ProgressPrimitive.Track;
export const ProgressIndicator = ProgressPrimitive.Indicator;
