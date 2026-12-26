import {Link} from '@inertiajs/react';
import {useState} from 'react';
import {LayoutGrid, MoreHorizontal, Pin, PinOff, X} from '@/components/icons';
import {ToolIcon} from '@/components/tools/tool-icon';
import {Popover, PopoverContent, PopoverTrigger} from '@/components/ui/popover';
import {useToolApps, type CurrentToolApp, type ToolApp} from '@/hooks/use-tool-apps';
import {cn} from '@/lib/utils';

function ToolAppItem({app, active, onTogglePin, onRemove}: {app: ToolApp; active: boolean; onTogglePin: (id: string) => void; onRemove: (id: string) => void}) {
    const [menuOpen, setMenuOpen] = useState(false);

    return <li className="group relative w-[68px] shrink-0 lg:w-full">
        <Link
            href={app.route}
            aria-current={active ? 'page' : undefined}
            aria-label={`Open ${app.name}`}
            title={app.name}
            className={cn(
                'flex flex-col items-center gap-1.5 rounded-xl px-1 py-1.5 text-center transition-colors hover:bg-brand-soft/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary',
                active && 'bg-brand-soft',
            )}
        >
            <span className={cn(
                'relative grid size-11 shrink-0 place-items-center rounded-xl border-2 shadow-sm transition-colors',
                active ? 'border-brand-secondary bg-brand-secondary text-white' : 'border-transparent bg-white text-brand-ink group-hover:border-brand-secondary/40',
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
                        'absolute right-0 top-0 z-10 grid size-6 place-items-center rounded-full border bg-white text-slate-500 opacity-100 shadow-sm transition-opacity hover:text-brand-ink focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-within:opacity-100',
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

export function ToolAppsRail({currentApp}: {currentApp?: CurrentToolApp | null}) {
    const {apps, togglePin, removeApp} = useToolApps(currentApp);

    return <nav
        aria-label="Apps"
        className="flex w-full shrink-0 items-start gap-1.5 overflow-x-auto border-b bg-(--background) px-2 py-2 lg:sticky lg:top-12 lg:h-[calc(100vh-3rem)] lg:w-[80px] lg:flex-col lg:items-stretch lg:gap-2 lg:overflow-x-hidden lg:overflow-y-auto lg:overscroll-contain lg:border-b-0 lg:border-r lg:px-1.5 lg:py-3"
    >
        <Link
            href="/pdf"
            className="group flex w-[68px] shrink-0 flex-col items-center gap-1.5 rounded-xl px-1 py-1.5 text-center transition-colors hover:bg-brand-soft/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary lg:w-full"
        >
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand-secondary text-white shadow-sm transition-colors group-hover:bg-brand-primary">
                <LayoutGrid aria-hidden="true" size={21}/>
            </span>
            <span className="text-[11px] font-bold leading-3.5 text-brand-heading">Apps</span>
        </Link>

        <span aria-hidden="true" className="mx-0.5 mt-2 h-9 w-px shrink-0 bg-slate-200 lg:mx-auto lg:my-0.5 lg:h-px lg:w-8"/>

        <ul className="flex shrink-0 items-start gap-1 lg:w-full lg:flex-col lg:gap-2">
            {apps.map(app => <ToolAppItem key={app.id} app={app} active={currentApp?.id === app.id} onTogglePin={togglePin} onRemove={removeApp}/>)}
        </ul>
    </nav>;
}
