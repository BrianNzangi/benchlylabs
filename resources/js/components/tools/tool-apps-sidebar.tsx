import {Link} from '@inertiajs/react';
import {useState, type PropsWithChildren} from 'react';
import {ArrowRight, ChevronRight, MoreHorizontal, Pin, PinOff, Search, X} from '@/components/icons';
import type {ToolGroup} from '@/components/tools/tool-catalog';
import {ToolIcon, ToolIconTile} from '@/components/tools/tool-icon';
import {Popover, PopoverContent, PopoverTrigger} from '@/components/ui/popover';
import type {CurrentToolApp, ToolApp} from '@/hooks/use-tool-apps';
import {appGroupAccents, appGroupIcons} from '@/lib/tool-apps';
import {cn} from '@/lib/utils';

function SidebarSection({title, children}: PropsWithChildren<{title: string}>) {
    return <section className="space-y-2.5">
        <h3 className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">{title}</h3>
        {children}
    </section>;
}

function SidebarAppTile({app, current, onTogglePin, onRemove, onClose}: {app: ToolApp; current: boolean; onTogglePin: (id: string) => void; onRemove: (id: string) => void; onClose: () => void}) {
    const [menuOpen, setMenuOpen] = useState(false);

    return <li className="group relative flex flex-col items-center">
        <Link
            href={app.route}
            aria-current={current ? 'page' : undefined}
            aria-label={`Open ${app.name}`}
            title={app.name}
            onClick={event => {
                if (current) {
                    event.preventDefault();
                }

                onClose();
            }}
            className="flex w-full flex-col items-center gap-2 rounded-xl px-1.5 py-2 text-center transition-colors hover:bg-brand-soft/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary"
        >
            <span className="relative block shrink-0">
                <ToolIconTile icon={app.icon} iconUrl={app.iconUrl} background={app.iconBackground} size={21} className="size-12"/>
                {app.pinned && <span aria-hidden="true" className="absolute -left-1 -top-1 grid size-4 place-items-center rounded-full border border-white bg-brand-primary text-white"><Pin size={9} fill="currentColor"/></span>}
            </span>
            <span className="line-clamp-2 max-w-full text-center text-xs font-semibold leading-4 text-brand-heading">{app.name}</span>
        </Link>
        <Popover open={menuOpen} onOpenChange={setMenuOpen}>
            <PopoverTrigger asChild>
                <button
                    type="button"
                    aria-label={`Options for ${app.name}`}
                    aria-expanded={menuOpen}
                    className={cn(
                        'absolute right-0.5 top-0 z-10 grid size-6 place-items-center rounded-full border bg-white text-slate-500 opacity-100 shadow-sm transition-opacity hover:text-brand-ink focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100',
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
    groups: ToolGroup[];
    query: string;
    activeGroup: string | null;
    onQueryChange: (value: string) => void;
    onSelectGroup: (groupId: string | null) => void;
    onTogglePin: (id: string) => void;
    onRemove: (id: string) => void;
    onClose: () => void;
};

export function ToolAppsSidebar({currentApp, apps, groups, query, activeGroup, onQueryChange, onSelectGroup, onTogglePin, onRemove, onClose}: Props) {
    const normalizedQuery = query.trim().toLowerCase();
    const visibleApps = apps.filter(app => !normalizedQuery || app.name.toLowerCase().includes(normalizedQuery));

    return <aside aria-label="Your apps" data-tool-apps-sidebar className="flex w-full min-w-0 flex-col border-b bg-white lg:sticky lg:top-12 lg:h-[calc(100vh-3rem)] lg:border-b-0 lg:border-r">
        <div className="w-full min-w-0 shrink-0 px-4 pb-3 pt-4">
            <h2 className="text-base font-bold text-brand-heading">Your apps</h2>
            <div className="relative mt-3">
                <label htmlFor="tool-apps-sidebar-search" className="sr-only">Search apps</label>
                <Search aria-hidden="true" size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/>
                <input
                    id="tool-apps-sidebar-search"
                    type="search"
                    value={query}
                    onChange={event => onQueryChange(event.target.value)}
                    onKeyDown={event => { if (event.key === 'Enter') { event.preventDefault(); } }}
                    placeholder="Search apps"
                    className="w-full rounded-xl border bg-(--background) py-2 pl-9 pr-3 text-sm text-brand-strong outline-none placeholder:text-slate-400 focus:border-brand-secondary focus:bg-white focus:ring-2 focus:ring-brand-secondary/20"
                />
            </div>
        </div>

        <div className="min-h-0 w-full min-w-0 flex-1 space-y-6 overflow-y-auto overscroll-contain px-4 pb-5 pt-1 scrollbar-none">
            <SidebarSection title="Pinned & recent">
                {visibleApps.length > 0 ? <ul className="grid grid-cols-3 gap-x-2 gap-y-3">
                    {visibleApps.map(app => <SidebarAppTile
                        key={app.id}
                        app={app}
                        current={currentApp?.id === app.id}
                        onTogglePin={onTogglePin}
                        onRemove={onRemove}
                        onClose={onClose}
                    />)}
                </ul> : <p className="rounded-xl bg-(--background) px-3 py-2 text-sm leading-6 text-slate-500">
                    {normalizedQuery ? 'No apps match your search.' : 'Apps you open are added here automatically.'}
                </p>}
            </SidebarSection>

            <section className="rounded-xl border border-brand-secondary/25 bg-white p-3.5">
                <p className="text-sm font-bold leading-5 text-brand-heading">Not sure which PDF tool you need?</p>
                <p className="mt-1 text-xs leading-5 text-slate-600">Match your task to the right tool in the PDF tool guide.</p>
                <a
                    href="/pages/choose-the-right-pdf-tool"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-brand-secondary transition-colors hover:text-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary"
                >
                    Read the guide
                    <ArrowRight aria-hidden="true" size={14}/>
                </a>
            </section>

            <SidebarSection title="Browse categories">
                <ul className="divide-y">
                    {groups.map(group => {
                        const active = activeGroup === group.id;
                        const [leftAccent, rightAccent] = appGroupAccents(group.id);
                        const description = group.tools.map(tool => tool.name).join(', ');

                        return <li key={group.id}>
                            <button
                                type="button"
                                aria-pressed={active}
                                onClick={() => onSelectGroup(active ? null : group.id)}
                                className={cn(
                                    'group flex w-full items-center gap-2.5 rounded-xl px-1.5 py-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary',
                                    active ? 'bg-brand-soft/70' : 'hover:bg-brand-soft/40',
                                )}
                            >
                                <span className="relative flex h-10 w-14 shrink-0 items-center justify-center">
                                    <span aria-hidden="true" className={cn('absolute left-0 top-1/2 h-8 w-8 -translate-y-1/2 rounded-lg opacity-75', leftAccent)}/>
                                    <span aria-hidden="true" className={cn('absolute right-0 top-1/2 h-8 w-8 -translate-y-1/2 rounded-lg opacity-75', rightAccent)}/>
                                    <span className="relative grid size-9 place-items-center rounded-lg bg-brand-secondary text-white shadow-sm">
                                        <ToolIcon icon={appGroupIcons[group.id] ?? 'LayoutGrid'} size={17}/>
                                    </span>
                                </span>
                                <span className="min-w-0 flex-1">
                                    <span className="block truncate text-sm font-bold text-brand-heading">{group.name}</span>
                                    <span className="mt-0.5 block truncate text-[11px] leading-4 text-slate-500">{description}</span>
                                </span>
                                <span className="shrink-0 rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-slate-600">{group.tools.length}</span>
                                <ChevronRight aria-hidden="true" size={16} className="shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-brand-ink"/>
                            </button>
                        </li>;
                    })}
                </ul>
            </SidebarSection>
        </div>
    </aside>;
}
