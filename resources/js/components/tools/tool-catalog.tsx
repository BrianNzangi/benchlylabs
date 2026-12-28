import {useEffect, useMemo, useState} from 'react';
import {cn} from '@/lib/utils';
import {FilterChip} from './filter-chip';
import {ToolGrid} from './tool-grid';
import type {DiscoveryTool} from './tool-card';

export type ToolGroup = {id: string; name: string; description?: string; tools: DiscoveryTool[]};

type Props = {groups: ToolGroup[]; title?: string; description?: string; className?: string};

export function ToolCatalog({groups, title = 'All PDF tools', description = 'Browse by what you need to do.', className}: Props) {
    const [activeGroup, setActiveGroup] = useState('all');
    const totalTools = groups.reduce((total, group) => total + group.tools.length, 0);
    const visibleGroups = useMemo(() => activeGroup === 'all' ? groups : groups.filter(group => group.id === activeGroup), [activeGroup, groups]);
    const visibleCount = activeGroup === 'all' ? totalTools : visibleGroups[0]?.tools.length ?? 0;

    useEffect(() => {
        const hash = window.location.hash;

        if (!hash.startsWith('#group-')) {
            return;
        }

        document.getElementById(hash.slice(1))?.scrollIntoView({block: 'start'});
    }, []);

    return <section aria-labelledby="tool-catalog-heading" className={cn('text-left', className)}>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between sm:gap-4">
            <div>
                <h2 id="tool-catalog-heading" className="text-2xl font-bold tracking-tight">{title}</h2>
                <p className="mt-1 text-sm text-slate-600">{description}</p>
            </div>
            <p aria-live="polite" className="text-sm font-semibold text-slate-500">{visibleCount} {visibleCount === 1 ? 'tool' : 'tools'}</p>
        </div>

        <div role="group" aria-label="Filter tools by function" className="-mx-4 mt-5 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
            <FilterChip active={activeGroup === 'all'} onClick={() => setActiveGroup('all')}>All</FilterChip>
            {groups.map(group => <FilterChip key={group.id} active={activeGroup === group.id} onClick={() => setActiveGroup(group.id)}>{group.name}</FilterChip>)}
        </div>

        <div className="mt-6 space-y-9">
            {visibleGroups.map(group => <div key={group.id} id={`group-${group.id}`} className="scroll-mt-24">
                {activeGroup === 'all' && <h3 className="mb-3 text-sm font-bold uppercase tracking-wide text-slate-500">{group.name}</h3>}
                <ToolGrid tools={group.tools}/>
            </div>)}
        </div>
    </section>;
}
