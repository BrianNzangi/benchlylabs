import {LoaderCircleIcon, RotateCcw, Upload, X} from '@/components/icons';
import {ToolIconTile} from '@/components/tools/tool-icon';
import {cn} from '@/lib/utils';
import {useEffect, useState, type ReactNode} from 'react';

type Props = {
    title: string;
    icon: string;
    iconUrl?: string | null;
    iconBackground?: string;
    summary?: ReactNode;
    emptyTitle?: string;
    emptySummary?: ReactNode;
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
    iconUrl,
    iconBackground,
    summary,
    emptyTitle = 'Add a PDF to start',
    emptySummary = 'Takes PDF · add one file',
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
    const progressPercent = progress == null ? null : Math.max(0, Math.min(100, Math.round(progress)));
    const empty = !busy && !hasTask;
    const heading = empty ? emptyTitle : busy ? busyLabel ?? `${title}…` : title;
    const subtitle = empty ? <span className="truncate">{emptySummary}</span>
        : busy ? <span className="truncate">{progressPercent != null ? `${progressPercent}%` : <>{detail}{detail ? ' · ' : ''}{elapsed}s elapsed</>}</span>
            : (summary || detail) ? <span className="truncate">{summary ?? detail}</span> : undefined;

    return <div className="sticky top-12 z-20 mb-6">
        <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-full h-6 bg-workspace"/>
        <div className="relative overflow-hidden rounded-xl border-2 bg-white shadow-lg">
        <div className="flex flex-wrap items-center gap-3 px-4 py-3.5 sm:flex-nowrap sm:px-5">
            {empty || busy
                ? <span className="grid size-11 shrink-0 place-items-center rounded-full bg-brand-soft text-brand-ink">
                    {empty ? <Upload aria-hidden="true" size={20}/> : <LoaderCircleIcon aria-hidden="true" size={20} className="animate-spin"/>}
                </span>
                : <ToolIconTile icon={icon} iconUrl={iconUrl} background={iconBackground} size={20} className="size-11 rounded-full"/>}
            <div className="min-w-0 flex-1">
                <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5">
                    <h2 className="truncate text-lg font-bold text-brand-heading">{heading}</h2>
                </div>
                {subtitle && <p className="mt-0.5 flex min-w-0 items-center gap-1.5 text-sm text-slate-500 sm:text-base">{subtitle}</p>}
            </div>
            <div className="flex shrink-0 items-center gap-2">
                {busy ? <>
                    {onCancel && <button type="button" onClick={onCancel} className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-full border border-red-200 bg-white px-3.5 text-xs font-semibold text-red-600 transition-colors hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600">
                        <X aria-hidden="true" size={14}/>Cancel
                    </button>}
                    {primaryAction}
                </> : <>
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
        </div>
    </div>;
}
