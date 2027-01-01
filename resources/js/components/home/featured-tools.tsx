import {Link} from '@inertiajs/react';
import {Files, LayoutGrid, Minimize2, Pencil, Repeat2, ScanText, ShieldCheck, type IconComponent} from '@/components/icons';
import {useMemo, useState} from 'react';
import {useAdConsent} from '@/components/ads/ad-consent';
import {AdSlot} from '@/components/ads/ad-slot';
import {SiteContainer} from '@/components/layout/site-container';
import {FilterChip} from '@/components/tools/filter-chip';
import {ToolCard} from '@/components/tools/tool-card';
import type {ToolGroup} from '@/components/tools/tool-catalog';
import type {AdConfig} from '@/types';

const TOOLS_BEFORE_AD = 8;
const MAX_TAB_TOOLS = 8;
const MAX_ALL_TOOLS = 12;

const groupIcons: Record<string, IconComponent> = {
    organize: Files,
    optimize: Minimize2,
    convert: Repeat2,
    edit: Pencil,
    security: ShieldCheck,
    intelligence: ScanText,
};

export function FeaturedTools({groups, ads}: {groups: ToolGroup[]; ads: AdConfig}) {
    const {consent} = useAdConsent();
    const [activeGroup, setActiveGroup] = useState('all');
    const items = useMemo(
        () => activeGroup === 'all'
            ? groups.flatMap(group => group.tools.map(tool => ({tool, label: group.name}))).slice(0, MAX_ALL_TOOLS)
            : groups
                .filter(group => group.id === activeGroup)
                .flatMap(group => group.tools.map(tool => ({tool, label: group.name})))
                .slice(0, MAX_TAB_TOOLS),
        [activeGroup, groups],
    );

    if (groups.length === 0) {
        return null;
    }

    const visibleTools = items.slice(0, TOOLS_BEFORE_AD);
    const remainingTools = items.slice(TOOLS_BEFORE_AD);
    const showHomepageAd = ads.enabled
        && Boolean(ads.creatives?.['homepage-tools'])
        && (!ads.consentRequired || consent === 'granted')
        && remainingTools.length > 0;

    return <section aria-labelledby="featured-tools" className="bg-(--background)">
        <SiteContainer className="py-6 lg:py-8">
            <div className="mx-auto max-w-2xl text-center">
                <h2 id="featured-tools" className="mt-2 text-2xl font-bold tracking-tight text-brand-heading sm:text-3xl">Featured PDF tools</h2>
                <p className="text-md leading-6 text-slate-600">Every tool is free and needs no account or installation.</p>
                <span aria-hidden="true" className="mx-auto my-4 block h-1 w-12 rounded-full bg-brand-accent"/>
            </div>

            <div className="mt-2">
                <div className="mx-auto w-fit max-w-full overflow-x-auto rounded-full border bg-white p-2">
                    <div role="group" aria-label="Filter featured tools by function" className="flex w-max gap-2 sm:w-auto sm:flex-wrap sm:justify-center">
                        <FilterChip active={activeGroup === 'all'} onClick={() => setActiveGroup('all')} icon={<LayoutGrid aria-hidden="true" size={16}/>}>All Tools</FilterChip>
                        {groups.map(group => {
                            const Icon = groupIcons[group.id] ?? LayoutGrid;

                            return <FilterChip key={group.id} active={activeGroup === group.id} onClick={() => setActiveGroup(group.id)} icon={<Icon aria-hidden="true" size={16}/>}>{group.name}</FilterChip>;
                        })}
                    </div>
                </div>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {visibleTools.map(({tool, label}) => <ToolCard key={tool.id} tool={tool} label={label}/>)}
                {showHomepageAd && <div className="col-span-full [&>aside]:my-0">
                    <AdSlot placement="homepage-tools" config={ads}/>
                </div>}
                {remainingTools.map(({tool, label}) => <ToolCard key={tool.id} tool={tool} label={label}/>)}
            </div>

            <div className="mt-6 text-center sm:mt-8">
                <Link href="/workspace" aria-label="Browse all Benchly Labs tools" className="inline-flex items-center justify-center rounded-lg border border-brand-secondary bg-brand-secondary px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary">All tools</Link>
            </div>
        </SiteContainer>
    </section>;
}
