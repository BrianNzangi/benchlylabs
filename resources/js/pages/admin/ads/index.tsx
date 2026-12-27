import {Link, router} from '@inertiajs/react';
import {Check, Clock3, Megaphone, Pencil, Plus, Settings2, Trash2, X} from '@/components/icons';
import {AdminButton, AdminEmptyState, AdminPageHeader, AdminPagination, IdentityCell, RowActions, SectionCard, SummaryCard, SummaryStrip} from '@/components/admin/admin-ui';
import {StatusBadge, type StatusTone} from '@/components/admin/status-badge';
import {SelectField} from '@/components/ui/select-field';
import {AdminLayout} from '@/layouts/admin-layout';
import type {AdminIdentity} from '@/types';

type Ad = {
    id: number;
    name: string;
    provider: string;
    placement: string;
    format: string;
    is_active: boolean;
    starts_at: string | null;
    ends_at: string | null;
    priority: number;
    clicks: number;
};

type Paginator = {
    data: Ad[];
    links: {url: string | null; label: string; active: boolean}[];
    from: number | null;
    to: number | null;
    total: number;
};

type Placement = {id: string; label: string; min_height: number};
type AdState = 'Active' | 'Scheduled' | 'Expired' | 'Inactive';

type Props = {
    admin: AdminIdentity;
    ads: Paginator;
    filters: {placement: string; provider: string; status: string};
    placements: Placement[];
    summary: {total: number; active: number; scheduled: number; expired: number; inactive: number};
};

const providerLabels: Record<string, string> = {awin: 'AWIN', custom: 'Custom'};
const formatLabels: Record<string, string> = {image: 'Image', link: 'Text link', html: 'AWIN HTML'};
const stateTones: Record<AdState, StatusTone> = {
    Active: 'green',
    Scheduled: 'blue',
    Expired: 'rose',
    Inactive: 'slate',
};

function stateOf(ad: Ad): AdState {
    const now = Date.now();

    if (ad.ends_at && new Date(ad.ends_at).getTime() <= now) {
        return 'Expired';
    }

    if (!ad.is_active) {
        return 'Inactive';
    }

    return ad.starts_at && new Date(ad.starts_at).getTime() > now ? 'Scheduled' : 'Active';
}

export default function AdsIndex({admin, ads, filters, placements, summary}: Props) {
    const applyFilter = (key: 'placement' | 'provider' | 'status', value: string) => {
        router.get('/admin/ads', {...filters, [key]: value === 'all' ? '' : value}, {preserveState: true, preserveScroll: true, replace: true});
    };

    const toggle = (ad: Ad) => router.post(`/admin/ads/${ad.id}/toggle`, {}, {preserveScroll: true});

    const remove = (ad: Ad) => {
        if (confirm(`Delete “${ad.name}”? This cannot be undone.`)) {
            router.delete(`/admin/ads/${ad.id}`, {preserveScroll: true});
        }
    };

    const hasFilters = filters.placement !== '' || filters.provider !== '' || filters.status !== '';

    return <AdminLayout admin={admin} title="Ads">
        <AdminPageHeader
            title="Ads"
            description="Managed AWIN and custom creatives. Active, in-schedule ads override AdSense for their placement."
            actions={<>
                <AdminButton asChild variant="outline"><Link href="/admin/ads/settings"><Settings2 aria-hidden="true" size={15}/>Ad settings</Link></AdminButton>
                <AdminButton asChild><Link href="/admin/ads/create"><Plus aria-hidden="true" size={15}/>New ad</Link></AdminButton>
            </>}
        />

        <SectionCard
            className="mt-4"
            headingId="ads-table-heading"
            title="Managed ads"
            description={`${ads.total} ${ads.total === 1 ? 'ad' : 'ads'} matching the current view`}
            actions={ads.total > 0 && <span className="text-[11px] text-[var(--admin-text-muted)]">Showing {ads.from ?? 0}–{ads.to ?? 0}</span>}
        >
            <div className="p-3 sm:p-4">
                <SummaryStrip>
                    <SummaryCard label="Active" value={summary.active.toLocaleString()} note="Eligible to render right now" icon={Megaphone} tone="green"/>
                    <SummaryCard label="Scheduled" value={summary.scheduled.toLocaleString()} note="Starts in the future" icon={Clock3} tone="blue"/>
                    <SummaryCard label="Expired" value={summary.expired.toLocaleString()} note="Past the end date" icon={X} tone={summary.expired > 0 ? 'red' : 'neutral'}/>
                    <SummaryCard label="Inactive" value={summary.inactive.toLocaleString()} note="Switched off or awaiting review" icon={Check} tone="neutral"/>
                </SummaryStrip>
            </div>

            <div className="flex flex-wrap items-center gap-2 border-y border-[var(--admin-border)] bg-[var(--admin-panel-muted)] px-3 py-2.5 sm:px-4">
                <SelectField ariaLabel="Placement" value={filters.placement || 'all'} onValueChange={value => applyFilter('placement', value)} triggerClassName="h-9 min-h-0 py-1.5 text-[13px]" className="w-[10.5rem] shrink-0" options={[{value: 'all', label: 'All placements'}, ...placements.map(placement => ({value: placement.id, label: placement.label}))]}/>
                <SelectField ariaLabel="Provider" value={filters.provider || 'all'} onValueChange={value => applyFilter('provider', value)} triggerClassName="h-9 min-h-0 py-1.5 text-[13px]" className="w-[8rem] shrink-0" options={[{value: 'all', label: 'All providers'}, {value: 'awin', label: 'AWIN'}, {value: 'custom', label: 'Custom'}]}/>
                <SelectField ariaLabel="Status" value={filters.status || 'all'} onValueChange={value => applyFilter('status', value)} triggerClassName="h-9 min-h-0 py-1.5 text-[13px]" className="w-[8.5rem] shrink-0" options={[{value: 'all', label: 'All statuses'}, {value: 'active', label: 'Active'}, {value: 'scheduled', label: 'Scheduled'}, {value: 'inactive', label: 'Inactive'}, {value: 'expired', label: 'Expired'}]}/>
                {hasFilters && <Link href="/admin/ads" className="ml-1 text-xs font-medium text-[var(--admin-text-secondary)] hover:text-[var(--admin-text)]">Reset filters</Link>}
            </div>

            {ads.data.length === 0
                ? <AdminEmptyState icon={Megaphone} title="No ads match these filters." description="Adjust the filters or create a new creative." action={<Link href="/admin/ads/create" className="text-xs font-medium text-[var(--admin-accent)] hover:underline">Create an ad</Link>}/>
                : <div className="admin-table-scroll">
                    <table className="admin-table min-w-[54rem] text-left">
                        <thead>
                            <tr>
                                <th>Ad</th>
                                <th>Placement</th>
                                <th>Provider</th>
                                <th>Status</th>
                                <th className="text-right">Clicks</th>
                                <th className="text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>{ads.data.map(ad => {
                            const state = stateOf(ad);

                            return <tr key={ad.id}>
                                <th scope="row" className="max-w-72">
                                    <IdentityCell name={ad.name} meta={`Priority ${ad.priority} · ${formatLabels[ad.format] ?? ad.format}`} href={`/admin/ads/${ad.id}/edit`} icon={Megaphone} tone={state === 'Active' ? 'green' : state === 'Scheduled' ? 'blue' : state === 'Expired' ? 'red' : 'neutral'}/>
                                </th>
                                <td>{placements.find(placement => placement.id === ad.placement)?.label ?? ad.placement}</td>
                                <td><StatusBadge tone={ad.provider === 'awin' ? 'violet' : 'slate'}>{providerLabels[ad.provider] ?? ad.provider}</StatusBadge></td>
                                <td><StatusBadge tone={stateTones[state]} dot>{state}</StatusBadge></td>
                                <td className="text-right tabular-nums">{ad.clicks.toLocaleString()}</td>
                                <td className="text-right">
                                    <RowActions
                                        label={`Actions for ${ad.name}`}
                                        actions={[
                                            {label: 'Edit ad', icon: Pencil, href: `/admin/ads/${ad.id}/edit`},
                                            {label: ad.is_active ? 'Deactivate' : 'Activate', icon: ad.is_active ? X : Check, onClick: () => toggle(ad)},
                                            {label: 'Delete', icon: Trash2, tone: 'danger', onClick: () => remove(ad)},
                                        ]}
                                    />
                                </td>
                            </tr>;
                        })}</tbody>
                    </table>
                </div>}

            <AdminPagination label="Ad pagination" links={ads.links} summary={ads.total === 0 ? 'No ads' : `Showing ${ads.from ?? 0}–${ads.to ?? 0} of ${ads.total}`}/>
        </SectionCard>
    </AdminLayout>;
}
