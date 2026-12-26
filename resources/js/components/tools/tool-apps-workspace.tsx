import {Link} from '@inertiajs/react';
import {useEffect, useMemo, useRef} from 'react';
import {ChevronLeft, ChevronRight, LayoutGrid, Search, Upload} from '@/components/icons';
import type {ToolGroup} from '@/components/tools/tool-catalog';
import {ToolIcon} from '@/components/tools/tool-icon';
import {cn} from '@/lib/utils';

const toolArtwork = (toolId: string) => `/images/apps/${toolId}.svg`;
const mostUsedToolIds = ['compress-pdf', 'merge-pdf', 'split-pdf', 'pdf-to-word', 'jpg-to-pdf', 'pdf-to-jpg'];

type Props = {
    groups: ToolGroup[];
    currentAppId?: string;
    query: string;
    activeGroup: string | null;
    onQueryChange: (value: string) => void;
    onSelectGroup: (value: string | null) => void;
    onClose: () => void;
};

export function ToolAppsWorkspace({groups, currentAppId, query, activeGroup, onQueryChange, onSelectGroup, onClose}: Props) {
    const heading = useRef<HTMLHeadingElement>(null);
    const shortcutRow = useRef<HTMLDivElement>(null);
    const allApps = useRef<HTMLElement>(null);
    const previousGroup = useRef(activeGroup);

    const allTools = useMemo(() => groups.flatMap(group => group.tools.map(tool => ({tool, group}))), [groups]);
    const normalizedQuery = query.trim().toLowerCase();
    const searchActive = normalizedQuery.length > 0;

    const shortcutTools = useMemo(() => allTools.filter(({tool}) => !searchActive || tool.name.toLowerCase().includes(normalizedQuery) || tool.shortDescription.toLowerCase().includes(normalizedQuery)), [allTools, normalizedQuery, searchActive]);
    const visibleTools = useMemo(() => allTools.filter(({tool, group}) => (!searchActive || tool.name.toLowerCase().includes(normalizedQuery) || tool.shortDescription.toLowerCase().includes(normalizedQuery)) && (!activeGroup || group.id === activeGroup)), [activeGroup, allTools, normalizedQuery, searchActive]);
    const mostUsedTools = useMemo(() => {
        const byId = new Map(allTools.map(item => [item.tool.id, item]));

        return mostUsedToolIds.map(id => byId.get(id)).filter((item): item is (typeof allTools)[number] => Boolean(item));
    }, [allTools]);
    const activeGroupName = groups.find(group => group.id === activeGroup)?.name;

    useEffect(() => {
        const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        heading.current?.focus({preventScroll: true});

        const closeOnEscape = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                onClose();
            }
        };

        document.addEventListener('keydown', closeOnEscape);

        return () => {
            document.removeEventListener('keydown', closeOnEscape);
            previousFocus?.focus({preventScroll: true});
        };
    }, [onClose]);

    useEffect(() => {
        if (previousGroup.current === activeGroup) {
            return;
        }

        previousGroup.current = activeGroup;
        allApps.current?.scrollIntoView({behavior: 'smooth', block: 'start'});
    }, [activeGroup]);

    const scrollShortcuts = (direction: number) => {
        shortcutRow.current?.scrollBy({left: direction * 300, behavior: 'smooth'});
    };

    const clearFilters = () => {
        onSelectGroup(null);
        onQueryChange('');
    };

    return <section
        aria-labelledby="tool-apps-workspace-title"
        data-tool-apps-workspace
        className="min-h-[calc(100vh-3rem)] bg-(--background) text-left"
    >
        <div className="bg-linear-to-br from-brand-soft via-(--background) to-amber-50/70">
            <div className="mx-auto max-w-290 px-4 pb-8 pt-8 text-center sm:px-6 sm:pt-12 lg:px-8">
                <h2
                    ref={heading}
                    id="tool-apps-workspace-title"
                    tabIndex={-1}
                    className="text-3xl font-extrabold tracking-tight text-brand-heading outline-none sm:text-4xl"
                >
                    What do you want to work on?
                </h2>
                <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
                    Choose a PDF app, search every tool, or upload a file to get a recommendation.
                </p>

                <div className="mx-auto mt-6 flex max-w-3xl flex-col gap-2 rounded-xl border bg-white p-2 shadow-lg shadow-slate-900/5 sm:flex-row sm:items-center">
                    <label htmlFor="tool-apps-workspace-search" className="sr-only">Search apps and tools</label>
                    <div className="flex min-w-0 flex-1 items-center gap-2 px-3">
                        <Search aria-hidden="true" size={18} className="shrink-0 text-slate-400"/>
                        <input
                            id="tool-apps-workspace-search"
                            type="search"
                            value={query}
                            onChange={event => onQueryChange(event.target.value)}
                            onKeyDown={event => { if (event.key === 'Enter') { event.preventDefault(); } }}
                            placeholder="Search apps and tools"
                            className="h-11 min-w-0 flex-1 bg-transparent text-sm text-brand-strong outline-none placeholder:text-slate-400"
                        />
                    </div>
                    <Link
                        href="/"
                        onClick={onClose}
                        className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-brand-secondary px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary"
                    >
                        <Upload aria-hidden="true" size={16}/>
                        Upload a file
                    </Link>
                </div>

                <div className="relative mx-auto mt-8 max-w-280">
                    <button
                        type="button"
                        aria-label="Scroll apps left"
                        onClick={() => scrollShortcuts(-1)}
                        className="absolute -left-3 top-1/2 z-10 hidden size-9 -translate-y-1/2 place-items-center rounded-full border bg-white text-slate-600 transition-colors hover:border-brand-secondary hover:text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary sm:grid"
                    >
                        <ChevronLeft aria-hidden="true" size={17}/>
                    </button>
                    <div ref={shortcutRow} className="flex snap-x items-start gap-3 overflow-x-auto px-8 pb-2 scrollbar-none">
                        {shortcutTools.map(({tool}) => <Link
                            key={`shortcut-${tool.id}`}
                            href={tool.route}
                            onClick={event => {
                                if (tool.id === currentAppId) {
                                    event.preventDefault();
                                }

                                onClose();
                            }}
                            className="group flex w-27.5 shrink-0 snap-start flex-col items-center gap-2 py-1 text-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary"
                        >
                            <span className="relative block h-21.5 w-27.5 overflow-hidden rounded-xl">
                                <img src={toolArtwork(tool.id)} alt="" width={110} height={86} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"/>
                                <span className="absolute bottom-2 left-2 grid size-9 place-items-center rounded-xl bg-brand-secondary text-white">
                                    <ToolIcon icon={tool.icon} size={18}/>
                                </span>
                            </span>
                            <span className="line-clamp-2 text-xs font-semibold leading-4 text-brand-heading">{tool.name}</span>
                        </Link>)}
                        {shortcutTools.length === 0 && <p className="w-full px-2 py-4 text-sm text-slate-500">No apps match "{query}".</p>}
                    </div>
                    <button
                        type="button"
                        aria-label="Scroll apps right"
                        onClick={() => scrollShortcuts(1)}
                        className="absolute -right-3 top-1/2 z-10 hidden size-9 -translate-y-1/2 place-items-center rounded-full border bg-white text-slate-600 shadow-md transition-colors hover:border-brand-secondary hover:text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary sm:grid"
                    >
                        <ChevronRight aria-hidden="true" size={17}/>
                    </button>
                </div>
            </div>
        </div>

        <div className="mx-auto max-w-290 px-4 pb-16 sm:px-6 lg:px-8">
            <section id="tool-apps-workspace-most-used" aria-labelledby="tool-apps-most-used-heading" className="pt-8">
                <h2 id="tool-apps-most-used-heading" className="text-2xl font-bold tracking-tight">Most used on Benchly Labs</h2>
                <div className="mt-4 rounded-xl border bg-white p-2 sm:p-3">
                    <div className="grid gap-x-3 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
                        {mostUsedTools.map(({tool}) => <Link
                            key={tool.id}
                            href={tool.route}
                            aria-label={`Open ${tool.name}`}
                            onClick={event => {
                                if (tool.id === currentAppId) {
                                    event.preventDefault();
                                }

                                onClose();
                            }}
                            className="group flex min-w-0 items-center gap-3 rounded-xl border border-transparent p-3 transition-colors hover:border-brand-secondary hover:bg-brand-soft/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary"
                        >
                            <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-brand-secondary text-white transition-transform duration-200 group-hover:scale-110">
                                <ToolIcon icon={tool.icon} size={22}/>
                            </span>
                            <span className="min-w-0 flex-1">
                                <span className="block truncate text-base font-bold text-brand-heading">{tool.name}</span>
                                <span className="mt-0.5 block line-clamp-2 text-sm font-medium leading-5 text-slate-500">{tool.shortDescription}</span>
                            </span>
                            <ChevronRight aria-hidden="true" size={18} className="shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-brand-ink"/>
                        </Link>)}
                    </div>
                </div>
            </section>

            <section ref={allApps} id="tool-apps-workspace-all" aria-labelledby="tool-apps-all-heading" className="scroll-mt-24 pt-10">
                <div className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                        <h2 id="tool-apps-all-heading" className="text-2xl font-bold tracking-tight">{activeGroupName ? `${activeGroupName} apps` : 'Every app in one place'}</h2>
                    </div>
                    {activeGroup && <button
                        type="button"
                        onClick={() => onSelectGroup(null)}
                        className="rounded-full border bg-white px-3.5 py-2 text-xs font-semibold text-brand-ink transition-colors hover:border-brand-secondary hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary"
                    >
                        Reset
                    </button>}
                </div>

                {visibleTools.length > 0 ? <ul className="mt-5 grid gap-x-8 rounded-xl border bg-white p-2 sm:p-3 md:grid-cols-2">
                    {visibleTools.map(({tool, group}) => <li key={tool.id} className="border-b py-1 last:border-b-0 md:nth-last-[-n+2]:border-b-0">
                        <Link
                            href={tool.route}
                            aria-label={`Open ${tool.name}`}
                            onClick={event => {
                                if (tool.id === currentAppId) {
                                    event.preventDefault();
                                }

                                onClose();
                            }}
                            className="group flex items-center gap-3 rounded-xl px-3 py-2 transition-colors hover:bg-brand-soft/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary"
                        >
                            <span className={cn('grid size-11 shrink-0 place-items-center rounded-xl text-white shadow-sm', tool.id === currentAppId ? 'bg-brand-primary' : 'bg-brand-secondary')}>
                                <ToolIcon icon={tool.icon} size={21}/>
                            </span>
                            <span className="min-w-0 flex-1">
                                <span className="block truncate text-base font-bold text-brand-heading">{tool.name}</span>
                                <span className="mt-0.5 block line-clamp-2 text-sm font-medium leading-5 text-slate-500">{tool.shortDescription || group.name}</span>
                            </span>
                            <ChevronRight aria-hidden="true" size={17} className="shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-brand-ink"/>
                        </Link>
                    </li>)}
                </ul> : <div className="mt-5 rounded-xl border bg-white p-8 text-center">
                    <span className="mx-auto grid size-12 place-items-center rounded-xl bg-brand-soft text-brand-ink"><LayoutGrid aria-hidden="true" size={22}/></span>
                    <p className="mt-3 text-sm font-semibold text-brand-heading">No apps match your search.</p>
                    <p className="mt-1 text-sm text-slate-500">Try a different name or clear the category filter.</p>
                    <button
                        type="button"
                        onClick={clearFilters}
                        className="mt-4 rounded-full border bg-white px-4 py-2 text-xs font-semibold text-brand-ink transition-colors hover:border-brand-secondary hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary"
                    >
                        Clear search and filters
                    </button>
                </div>}
            </section>
        </div>
    </section>;
}
