import {Link} from '@inertiajs/react';
import {Image as ImageIcon, ImagePlus, Layers, Globe, Pencil, Wrench, X} from '@/components/icons';
import {useEffect, useState} from 'react';
import {AdminButton, AdminEmptyState, AdminPageHeader, SectionCard, SummaryCard, SummaryStrip} from '@/components/admin/admin-ui';
import {StatusBadge} from '@/components/admin/status-badge';
import {SelectField} from '@/components/ui/select-field';
import {ToolIconTile} from '@/components/tools/tool-icon';
import {AdminLayout} from '@/layouts/admin-layout';
import type {AdminIdentity} from '@/types';

type ToolRow = {
    id: string;
    name: string;
    category: string;
    route: string;
    icon: string;
    iconUrl: string | null;
    iconBackground: string;
    iconIsCustom: boolean;
    artworkUrl: string | null;
    artworkIsCustom: boolean;
    hasOpenGraph: boolean;
    updatedAt: string | null;
};

type Props = {
    admin: AdminIdentity;
    tools: ToolRow[];
    summary: {total: number; icons: number; artwork: number; openGraph: number};
};

type ToolFilters = {category: string; asset: string};

const FILTER_STORAGE_KEY = 'benchly.tools.filters.v1';
const DEFAULT_FILTERS: ToolFilters = {category: 'all', asset: 'all'};
const ASSET_FILTERS = ['all', 'missing-icon', 'missing-artwork', 'missing-og', 'missing-any'];
const dateTime = new Intl.DateTimeFormat('en', {dateStyle: 'medium', timeStyle: 'short'});

function loadStoredFilters(): ToolFilters {
    if (typeof window === 'undefined') {
        return DEFAULT_FILTERS;
    }

    try {
        const parsed: unknown = JSON.parse(window.localStorage.getItem(FILTER_STORAGE_KEY) ?? 'null');

        if (! parsed || typeof parsed !== 'object') {
            return DEFAULT_FILTERS;
        }

        const stored = parsed as Partial<ToolFilters>;

        return {
            category: typeof stored.category === 'string' && stored.category.length <= 80 ? stored.category : 'all',
            asset: typeof stored.asset === 'string' && ASSET_FILTERS.includes(stored.asset) ? stored.asset : 'all',
        };
    } catch {
        return DEFAULT_FILTERS;
    }
}

export default function ToolsIndex({admin, tools, summary}: Props) {
    const categories = Array.from(new Set(tools.map(tool => tool.category))).sort((first, second) => first.localeCompare(second));
    const [filters, setFilters] = useState<ToolFilters>(DEFAULT_FILTERS);
    const [filtersLoaded, setFiltersLoaded] = useState(false);
    const hasActiveFilters = filters.category !== 'all' || filters.asset !== 'all';

    useEffect(() => {
        const stored = loadStoredFilters();

        setFilters({
            category: categories.includes(stored.category) ? stored.category : 'all',
            asset: stored.asset,
        });
        setFiltersLoaded(true);
    }, []);

    useEffect(() => {
        if (! filtersLoaded) {
            return;
        }

        try {
            if (filters.category === 'all' && filters.asset === 'all') {
                window.localStorage.removeItem(FILTER_STORAGE_KEY);
            } else {
                window.localStorage.setItem(FILTER_STORAGE_KEY, JSON.stringify(filters));
            }
        } catch {
            // Filter persistence is best effort.
        }
    }, [filters, filtersLoaded]);

    const clearFilters = () => {
        setFilters(DEFAULT_FILTERS);

        try {
            window.localStorage.removeItem(FILTER_STORAGE_KEY);
        } catch {
            // Filter persistence is best effort.
        }
    };

    const visible = tools.filter(tool => {
        if (filters.category !== 'all' && tool.category !== filters.category) {
            return false;
        }

        if (filters.asset === 'missing-icon') return ! tool.iconIsCustom;
        if (filters.asset === 'missing-artwork') return ! tool.artworkIsCustom;
        if (filters.asset === 'missing-og') return ! tool.hasOpenGraph;
        if (filters.asset === 'missing-any') return ! tool.iconIsCustom || ! tool.artworkIsCustom || ! tool.hasOpenGraph;

        return true;
    });

    return <AdminLayout admin={admin} title="Tools">
        <AdminPageHeader title="Tools" description="Manage the uploaded icons, app artwork, and per-tool Open Graph settings for the tools registered in code."/>

        <SummaryStrip className="mt-4">
            <SummaryCard label="Registered tools" value={summary.total.toLocaleString()} note="Manage identity in ToolRegistry" icon={Wrench} tone="neutral"/>
            <SummaryCard label="Custom icons" value={summary.icons.toLocaleString()} note={`${summary.total - summary.icons} using fallback icons`} icon={ImagePlus} tone="blue"/>
            <SummaryCard label="Custom artwork" value={summary.artwork.toLocaleString()} note={`${summary.total - summary.artwork} using fallback or missing artwork`} icon={ImageIcon} tone="violet"/>
            <SummaryCard label="Custom Open Graph" value={summary.openGraph.toLocaleString()} note={`${summary.total - summary.openGraph} using the default social image`} icon={Globe} tone="green"/>
        </SummaryStrip>

        <SectionCard
            className="mt-4"
            headingId="tools-table-heading"
            title="Tool registry"
            description="Tool IDs, routes, handlers, and visibility remain code-owned. Uploads and social settings are managed here."
            actions={<>
                <SelectField ariaLabel="Filter by category" value={filters.category} onValueChange={value => setFilters(current => ({...current, category: value}))} triggerClassName="h-9 min-h-0 py-1.5 text-[13px]" className="w-44" options={[
                    {value: 'all', label: 'All categories'},
                    ...categories.map(category => ({value: category, label: category})),
                ]}/>
                <SelectField ariaLabel="Filter by asset status" value={filters.asset} onValueChange={value => setFilters(current => ({...current, asset: value}))} triggerClassName="h-9 min-h-0 py-1.5 text-[13px]" className="w-52" options={[
                    {value: 'all', label: 'All asset states'},
                    {value: 'missing-icon', label: 'Fallback icon'},
                    {value: 'missing-artwork', label: 'Fallback or no artwork'},
                    {value: 'missing-og', label: 'Default Open Graph'},
                    {value: 'missing-any', label: 'Any fallback asset'},
                ]}/>
                {hasActiveFilters && <AdminButton type="button" variant="ghost" onClick={clearFilters}><X aria-hidden="true" size={14}/>Clear filters</AdminButton>}
            </>}
        >
            {visible.length === 0
                ? <AdminEmptyState
                    icon={Layers}
                    title="No tools match these filters."
                    description="Choose another category or asset state, or clear the filters."
                    action={hasActiveFilters ? <AdminButton type="button" variant="outline" size="sm" onClick={clearFilters}><X aria-hidden="true" size={13}/>Clear filters</AdminButton> : undefined}
                />
                : <div className="admin-table-scroll">
                    <table className="admin-table min-w-[64rem] text-left">
                        <thead>
                            <tr>
                                <th>Tool</th>
                                <th>Category</th>
                                <th>App artwork</th>
                                <th>Icon</th>
                                <th>Open Graph</th>
                                <th>Updated</th>
                                <th className="text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody>{visible.map(tool => <tr key={tool.id}>
                            <th scope="row" className="max-w-72">
                                <div className="flex min-w-0 items-center gap-2.5">
                                    <ToolIconTile icon={tool.icon} iconUrl={tool.iconUrl} background={tool.iconBackground} size={18} className="size-9"/>
                                    <div className="min-w-0">
                                        <Link href={`/admin/tools/${tool.id}/edit`} className="block truncate text-[13px] font-medium text-[var(--admin-text)] transition hover:text-[var(--admin-accent)]">{tool.name}</Link>
                                        <span className="mt-0.5 block truncate font-mono text-[10px] text-[var(--admin-text-muted)]">{tool.id}</span>
                                    </div>
                                </div>
                            </th>
                            <td><StatusBadge tone={tool.category === 'PDF Tools' ? 'blue' : 'violet'}>{tool.category}</StatusBadge></td>
                            <td>
                                <div className="flex items-center gap-2.5">
                                    {tool.artworkUrl
                                        ? <img src={tool.artworkUrl} alt="" loading="lazy" className="h-9 w-12 shrink-0 rounded-md border border-[var(--admin-border)] object-cover"/>
                                        : <span data-tone="slate" className="admin-icon-tile"><ImageIcon aria-hidden="true" size={15}/></span>}
                                    <div className="min-w-0">
                                        {tool.artworkIsCustom
                                            ? <StatusBadge tone="green" dot>Custom</StatusBadge>
                                            : tool.artworkUrl
                                                ? <StatusBadge tone="slate">Fallback</StatusBadge>
                                                : <StatusBadge tone="amber" dot>Missing</StatusBadge>}
                                    </div>
                                </div>
                            </td>
                            <td>{tool.iconIsCustom ? <StatusBadge tone="green" dot>Custom</StatusBadge> : <StatusBadge tone="slate">Fallback</StatusBadge>}</td>
                            <td>{tool.hasOpenGraph ? <StatusBadge tone="violet" dot>Custom</StatusBadge> : <StatusBadge tone="slate">Default</StatusBadge>}</td>
                            <td className="whitespace-nowrap text-xs text-[var(--admin-text-muted)]">{tool.updatedAt ? dateTime.format(new Date(tool.updatedAt)) : '—'}</td>
                            <td className="text-right">
                                <AdminButton asChild variant="ghost" size="sm">
                                    <Link href={`/admin/tools/${tool.id}/edit`} aria-label={`Edit ${tool.name}`}><Pencil aria-hidden="true" size={14}/>Edit</Link>
                                </AdminButton>
                            </td>
                        </tr>)}</tbody>
                    </table>
                </div>}
        </SectionCard>
    </AdminLayout>;
}
