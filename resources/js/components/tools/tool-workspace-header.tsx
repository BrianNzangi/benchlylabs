import {LoaderCircleIcon, RotateCcw, X} from '@/components/icons';
import {ToolIcon} from '@/components/tools/tool-icon';
import {cn} from '@/lib/utils';
import {useEffect, useState, type ReactNode} from 'react';

type Props = {
    title: string;
    icon: string;
    summary?: ReactNode;
    busy?: boolean;
    busyLabel?: string;
    detail?: ReactNode;
    progress?: number | null;
    hasTask?: boolean;
    onNewTask?: () => void;
    newTaskDisabled?: boolean;
    primaryAction?: ReactNode;
    onCancel?: () => void;
};

export function ToolWorkspaceHeader({
    title,
    icon,
    summary,
    busy = false,
    busyLabel,
    detail,
    progress = null,
    hasTask = false,
    onNewTask,
    newTaskDisabled = false,
    primaryAction,
    onCancel,
}: Props) {
    const [elapsed, setElapsed] = useState(0);

    useEffect(() => {
        if (!busy) {
            setElapsed(0);

            return;
        }

        setElapsed(0);
        const timer = window.setInterval(() => setElapsed(value => value + 1), 1000);

        return () => window.clearInterval(timer);
    }, [busy]);

    const boundedProgress = progress == null ? null : Math.max(4, Math.min(100, progress));

    return <div className="sticky top-12 z-20 mb-4 overflow-hidden rounded-xl border bg-white">
        <div className="flex flex-wrap items-center gap-3 px-4 py-3 sm:flex-nowrap">
            <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand-ink">
                {busy ? <LoaderCircleIcon aria-hidden="true" size={18} className="animate-spin"/> : <ToolIcon icon={icon} size={18}/>}
            </span>
            <div className="min-w-0 flex-1">
                <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5">
                    <h2 className="truncate text-sm font-bold text-brand-heading">{busy ? busyLabel ?? `${title}…` : title}</h2>
                    {!busy && summary && <span className="truncate text-xs text-slate-500">{summary}</span>}
                </div>
                {busy && <p className="mt-0.5 truncate text-xs text-slate-500">{detail}{detail ? ' · ' : ''}{elapsed}s elapsed</p>}
            </div>
            <div className="flex shrink-0 items-center gap-2">
                {busy ? <button type="button" onClick={onCancel} className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-full border border-red-200 bg-white px-3.5 text-xs font-semibold text-red-600 transition-colors hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600">
                    <X aria-hidden="true" size={14}/>Cancel
                </button> : <>
                    {hasTask && onNewTask && <button type="button" onClick={onNewTask} disabled={newTaskDisabled} className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-full border bg-white px-3.5 text-xs font-semibold text-brand-ink transition-colors hover:border-brand-secondary hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:cursor-not-allowed disabled:opacity-40">
                        <RotateCcw aria-hidden="true" size={14}/>New task
                    </button>}
                    {primaryAction}
                </>}
            </div>
        </div>
        {busy && <div className={cn('absolute inset-x-0 bottom-0 h-0.5 bg-brand-soft', boundedProgress == null && 'overflow-hidden')}>
            <div className={cn('h-full bg-brand-secondary transition-[width] duration-500', boundedProgress == null && 'w-1/3 animate-pulse')} style={boundedProgress != null ? {width: `${boundedProgress}%`} : undefined}/>
        </div>}
    </div>;
}
