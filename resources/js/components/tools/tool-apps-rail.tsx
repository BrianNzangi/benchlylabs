import {Link} from '@inertiajs/react';
import DashboardSquare02Icon from '@hugeicons/core-free-icons/DashboardSquare02Icon';
import {HugeiconsIcon} from '@hugeicons/react';
import {useState} from 'react';
import {MoreHorizontal, Pin, PinOff, X} from '@/components/icons';
import {ToolIcon} from '@/components/tools/tool-icon';
import {Popover, PopoverContent, PopoverTrigger} from '@/components/ui/popover';
import type {CurrentToolApp, ToolApp} from '@/hooks/use-tool-apps';
import {cn} from '@/lib/utils';

function ToolAppItem({app, active, current, workspaceOpen, onTogglePin, onRemove, onCloseWorkspace}: {app: ToolApp; active: boolean; current: boolean; workspaceOpen: boolean; onTogglePin: (id: string) => void; onRemove: (id: string) => void; onCloseWorkspace: () => void}) {
    const [menuOpen, setMenuOpen] = useState(false);

    return <li className="group relative w-17 shrink-0 lg:w-full">
        <Link
            href={app.route}
            aria-current={current ? 'page' : undefined}
            aria-label={`Open ${app.name}`}
            title={app.name}
            onClick={event => {
                if (workspaceOpen) {
                    if (current) {
                        event.preventDefault();
                    }

                    onCloseWorkspace();

                    return;
                }

                if (current) {
                    event.preventDefault();
                }
            }}
            className={cn(
                'flex flex-col items-center gap-1.5 rounded-xl px-1 py-1.5 text-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary lg:ml-1.5 lg:min-h-[74px] lg:justify-center lg:rounded-l-2xl lg:rounded-r-none lg:py-2',
                active ? 'relative z-10 border border-slate-200 bg-white shadow-sm lg:border-y lg:border-l lg:border-r-0 lg:shadow-none' : 'hover:bg-brand-soft/70',
            )}
        >
            <span className={cn(
                'relative grid size-11 shrink-0 place-items-center rounded-xl border-2 transition-colors',
                active ? 'border-brand-secondary bg-brand-secondary text-white' : app.pinned ? 'border-transparent bg-brand-secondary text-white group-hover:border-brand-secondary/40' : 'border-transparent bg-white text-brand-ink group-hover:border-brand-secondary/40',
            )}>
                <ToolIcon icon={app.icon} size={20}/>
                {app.pinned && <span aria-hidden="true" className="absolute -left-1 -top-1 grid size-4 place-items-center rounded-full border border-white bg-brand-primary text-white"><Pin size={9} fill="currentColor"/></span>}
            </span>
            <span className={cn('line-clamp-2 max-w-full text-[11px] font-semibold leading-3.5', active ? 'text-brand-heading' : 'text-slate-600')}>{app.name}</span>
        </Link>
        <Popover open={menuOpen} onOpenChange={setMenuOpen}>
            <PopoverTrigger asChild>
                <button
                    type="button"
                    aria-label={`Options for ${app.name}`}
                    aria-expanded={menuOpen}
                    className={cn(
                        'absolute right-0 top-0 z-20 grid size-6 place-items-center rounded-full border bg-white text-slate-500 opacity-100 shadow-sm transition-opacity hover:text-brand-ink focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary lg:right-1 lg:top-1 lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-within:opacity-100',
                        menuOpen && 'opacity-100',
                    )}
                >
                    <MoreHorizontal aria-hidden="true" size={13}/>
                </button>
            </PopoverTrigger>
            <PopoverContent side="right" align="start" sideOffset={8} collisionPadding={8} className="w-44 p-1.5">
                <button
                    type="button"
                    onClick={() => { onTogglePin(app.id); setMenuOpen(false); }}
                    className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-semibold text-slate-700 transition-colors hover:bg-brand-soft hover:text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary"
                >
                    {app.pinned ? <PinOff aria-hidden="true" size={14}/> : <Pin aria-hidden="true" size={14}/>}
                    {app.pinned ? 'Unpin app' : 'Pin app'}
                </button>
                <button
                    type="button"
                    onClick={() => { onRemove(app.id); setMenuOpen(false); }}
                    className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-semibold text-red-600 transition-colors hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
                >
                    <X aria-hidden="true" size={14}/>
                    Remove app
                </button>
            </PopoverContent>
        </Popover>
    </li>;
}

type Props = {
    currentApp?: CurrentToolApp | null;
    apps: ToolApp[];
    appsOpen: boolean;
    onToggleApps: () => void;
    onCloseApps: () => void;
    onTogglePin: (id: string) => void;
    onRemove: (id: string) => void;
};

export function ToolAppsRail({currentApp, apps, appsOpen, onToggleApps, onCloseApps, onTogglePin, onRemove}: Props) {
    return <nav
        aria-label="Apps"
        className="relative flex w-full shrink-0 items-start gap-1.5 overflow-x-auto border-b bg-(--background) px-2 py-2 lg:sticky lg:top-12 lg:h-[calc(100vh-3rem)] lg:w-20 lg:flex-col lg:items-stretch lg:gap-2 lg:overflow-x-hidden lg:overflow-y-auto lg:overscroll-contain lg:border-b-0 lg:px-0 lg:py-3"
    >
        <button
            type="button"
            onClick={onToggleApps}
            aria-haspopup="dialog"
            aria-expanded={appsOpen}
            className={cn(
                'group flex w-17 shrink-0 flex-col items-center gap-1.5 rounded-xl px-1 py-1.5 text-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary lg:ml-1.5 lg:min-h-[74px] lg:w-[calc(100%-0.375rem)] lg:justify-center lg:rounded-l-2xl lg:rounded-r-none lg:py-2',
                appsOpen ? 'relative z-10 border border-slate-200 bg-white shadow-sm lg:border-y lg:border-l lg:border-r-0 lg:shadow-none' : 'hover:bg-brand-soft/70',
            )}
        >
            <span className={cn('grid size-11 shrink-0 place-items-center rounded-xl bg-brand-secondary text-white shadow-sm transition-colors', !appsOpen && 'group-hover:bg-brand-primary')}>
                <HugeiconsIcon icon={DashboardSquare02Icon} size={21} color="currentColor" strokeWidth={2} aria-hidden="true"/>
            </span>
            <span className="text-[11px] font-bold leading-3.5 text-brand-heading">Apps</span>
        </button>

        <span aria-hidden="true" className="mx-0.5 mt-2 h-9 w-px shrink-0 bg-slate-200 lg:mx-auto lg:my-0.5 lg:h-px lg:w-8"/>

        <ul className="flex shrink-0 items-start gap-1 lg:w-full lg:flex-col lg:gap-2">
            {apps.map(app => <ToolAppItem
                key={app.id}
                app={app}
                active={!appsOpen && currentApp?.id === app.id}
                current={currentApp?.id === app.id}
                workspaceOpen={appsOpen}
                onTogglePin={onTogglePin}
                onRemove={onRemove}
                onCloseWorkspace={onCloseApps}
            />)}
        </ul>

        <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 z-0 hidden w-px bg-slate-200 lg:block"/>
    </nav>;
}
