import {Link} from '@inertiajs/react';
import {ArrowRight, Search} from '@/components/icons';
import {ToolIcon} from '@/components/tools/tool-icon';
import {cn} from '@/lib/utils';
import {useMemo, useState} from 'react';
import type {NavCategory} from '@/types';

export function MegaMenuPanel({category, currentPath}: {category: NavCategory; currentPath: string}) {
    const [query, setQuery] = useState('');
    const [activeGroup, setActiveGroup] = useState<string | null>(null);
    const totalTools = useMemo(() => category.groups.reduce((total, group) => total + group.tools.length, 0), [category.groups]);
    const term = query.trim().toLowerCase();
    const filteredGroups = useMemo(() => category.groups
        .filter(group => activeGroup === null || group.id === activeGroup)
        .map(group => ({
            ...group,
            tools: term === ''
                ? group.tools
                : group.tools.filter(tool => `${tool.name} ${tool.shortDescription} ${group.name ?? ''}`.toLowerCase().includes(term)),
        }))
        .filter(group => group.tools.length > 0), [activeGroup, category.groups, term]);
    const visibleCount = filteredGroups.reduce((total, group) => total + group.tools.length, 0);
    const hasMultipleGroups = category.groups.length > 1;
    const resetFilters = () => {
        setQuery('');
        setActiveGroup(null);
    };

    return <div className="grid gap-5 p-4 sm:p-5 lg:grid-cols-[236px_minmax(0,1fr)] lg:gap-7">
        <aside className="flex flex-col gap-4 rounded-xl bg-[var(--surface-muted)] p-3.5">
            <div className="relative">
                <Search aria-hidden="true" size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/>
                <input
                    type="search"
                    value={query}
                    onChange={event => setQuery(event.target.value)}
                    placeholder="Search tools"
                    aria-label={`Search ${category.name} tools`}
                    className="h-10 w-full rounded-lg border bg-white pl-9 pr-3 text-sm text-slate-700 shadow-sm outline-none placeholder:text-slate-400 focus:border-brand-secondary focus:ring-2 focus:ring-brand-secondary/20"
                />
            </div>

            <div className="grid gap-1">
                <button
                    type="button"
                    aria-pressed={activeGroup === null}
                    onClick={() => setActiveGroup(null)}
                    className={cn(
                        'flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary',
                        activeGroup === null ? 'bg-brand-soft font-semibold text-brand-ink' : 'text-slate-600 hover:bg-white hover:text-brand-ink',
                    )}
                >
                    <span>All tools</span>
                    <span className={cn('inline-flex min-w-6 justify-center rounded-full px-1.5 py-0.5 text-[11px] font-semibold tabular-nums', activeGroup === null ? 'bg-white text-brand-ink' : 'bg-white text-slate-500')}>{totalTools}</span>
                </button>

                {hasMultipleGroups && <ul className="mt-2 grid gap-0.5" aria-label="Filter tools by group">
                    {category.groups.map(group => {
                        const active = activeGroup === group.id;

                        return <li key={group.id}>
                            <button
                                type="button"
                                aria-pressed={active}
                                onClick={() => setActiveGroup(active ? null : group.id)}
                                className={cn(
                                    'flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary',
                                    active ? 'bg-brand-soft font-semibold text-brand-ink' : 'text-slate-600 hover:bg-white hover:text-brand-ink',
                                )}
                            >
                                <span>{group.name}</span>
                                <span className={cn('text-[11px] font-semibold tabular-nums', active ? 'text-brand-ink' : 'text-slate-500')}>{group.tools.length}</span>
                            </button>
                        </li>;
                    })}
                </ul>}
            </div>

            <div className="mt-auto border-t pt-3.5">
                <p className="text-xs text-slate-500">{totalTools} {totalTools === 1 ? 'tool' : 'tools'} available</p>
                <Link href={category.route} className="mt-2.5 flex h-9 w-full items-center justify-center gap-1.5 rounded-full border bg-white px-3 text-xs font-semibold text-brand-ink shadow-sm transition-colors hover:border-brand-secondary hover:text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary">
                    View all {category.name}
                    <ArrowRight aria-hidden="true" size={14}/>
                </Link>
                {category.id === 'pdf' && <Link href="/pages/choose-the-right-pdf-tool" className="mt-2.5 block text-center text-[11px] font-medium leading-4 text-slate-500 transition-colors hover:text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary">
                    Not sure which tool? Read the guide
                </Link>}
            </div>
        </aside>

        <div className="min-w-0">
            <p aria-live="polite" className="sr-only">{visibleCount} of {totalTools} {totalTools === 1 ? 'tool' : 'tools'} shown</p>

            {filteredGroups.length > 0 ? <div className={cn('grid gap-x-6 gap-y-7', hasMultipleGroups ? 'grid-cols-3' : 'grid-cols-1')}>
                {filteredGroups.map(group => <section key={group.id} aria-labelledby={`nav-group-${category.id}-${group.id}`}>
                    <h3 id={`nav-group-${category.id}-${group.id}`} className="text-[11px] font-bold uppercase tracking-[0.14em] text-brand-ink">{group.name}</h3>
                    <ul className="mt-2.5 grid gap-0.5">
                        {group.tools.map(tool => {
                            const active = currentPath === tool.route;

                            return <li key={tool.id}>
                                <Link
                                    href={tool.route}
                                    aria-current={active ? 'page' : undefined}
                                    className={cn(
                                        'group -mx-2 flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary',
                                        active ? 'bg-brand-soft text-brand-ink' : 'text-slate-700 hover:bg-[var(--surface-muted)] hover:text-brand-ink',
                                    )}
                                >
                                    <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-brand-secondary text-white shadow-sm">
                                        <ToolIcon icon={tool.icon} iconUrl={tool.iconUrl} size={16}/>
                                    </span>
                                    <span className="min-w-0 leading-5">{tool.name}</span>
                                </Link>
                            </li>;
                        })}
                    </ul>
                </section>)}
            </div> : <div className="flex min-h-56 flex-col items-center justify-center rounded-xl border border-dashed bg-[var(--surface-muted)] p-8 text-center">
                <span className="grid size-10 place-items-center rounded-full bg-brand-soft text-brand-ink"><Search aria-hidden="true" size={18}/></span>
                <p className="mt-3 text-sm font-semibold text-brand-heading">No tools match your search</p>
                <p className="mt-1 max-w-xs text-xs leading-5 text-slate-500">Try a different search or view every tool in this category.</p>
                <button type="button" onClick={resetFilters} className="mt-4 inline-flex h-8 items-center rounded-full border bg-white px-3 text-xs font-semibold text-brand-ink shadow-sm transition-colors hover:border-brand-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary">Show all tools</button>
            </div>}
        </div>
    </div>;
}
