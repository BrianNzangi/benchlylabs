import {Link, router} from '@inertiajs/react';
import {Button} from '@/components/ui/button';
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

type Props = {
    admin: AdminIdentity;
    ads: Paginator;
    filters: {placement: string; provider: string; status: string};
    placements: Placement[];
};

const providerLabels: Record<string, string> = {awin: 'AWIN', custom: 'Custom'};

function stateOf(ad: Ad): 'Active' | 'Scheduled' | 'Expired' | 'Inactive' {
    const now = Date.now();

    if (ad.ends_at && new Date(ad.ends_at).getTime() <= now) {
        return 'Expired';
    }

    if (!ad.is_active) {
        return 'Inactive';
    }

    return ad.starts_at && new Date(ad.starts_at).getTime() > now ? 'Scheduled' : 'Active';
}

export default function AdsIndex({admin, ads, filters, placements}: Props) {
    const applyFilter = (key: 'placement' | 'provider' | 'status', value: string) => {
        router.get('/admin/ads', {...filters, [key]: value === 'all' ? '' : value}, {preserveState: true, preserveScroll: true, replace: true});
    };

    const toggle = (ad: Ad) => router.post(`/admin/ads/${ad.id}/toggle`, {}, {preserveScroll: true});

    const remove = (ad: Ad) => {
        if (confirm(`Delete “${ad.name}”? This cannot be undone.`)) {
            router.delete(`/admin/ads/${ad.id}`, {preserveScroll: true});
        }
    };

    return <AdminLayout admin={admin} title="Ads">
        <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
                <h1 className="text-2xl font-bold text-brand-heading">Ads</h1>
                <p className="mt-1 max-w-2xl text-sm text-slate-600">Managed AWIN and custom creatives. Active, in-schedule ads override AdSense for their placement.</p>
            </div>
            <div className="flex flex-wrap gap-2">
                <Button asChild variant="outline"><Link href="/admin/ads/settings">Ad settings</Link></Button>
                <Button asChild><Link href="/admin/ads/create">New ad</Link></Button>
            </div>
        </div>

        <div className="mt-6 grid gap-4 rounded-xl border bg-white p-4 sm:grid-cols-3">
            <SelectField id="filter-placement" label="Placement" value={filters.placement || 'all'} onValueChange={value => applyFilter('placement', value)} options={[{value: 'all', label: 'All placements'}, ...placements.map(placement => ({value: placement.id, label: placement.label}))]}/>
            <SelectField id="filter-provider" label="Provider" value={filters.provider || 'all'} onValueChange={value => applyFilter('provider', value)} options={[{value: 'all', label: 'All providers'}, {value: 'awin', label: 'AWIN'}, {value: 'custom', label: 'Custom'}]}/>
            <SelectField id="filter-status" label="Status" value={filters.status || 'all'} onValueChange={value => applyFilter('status', value)} options={[{value: 'all', label: 'All statuses'}, {value: 'active', label: 'Active'}, {value: 'scheduled', label: 'Scheduled'}, {value: 'inactive', label: 'Inactive'}, {value: 'expired', label: 'Expired'}]}/>
        </div>

        <div className="mt-6 overflow-x-auto rounded-xl border bg-white">
            <table className="w-full min-w-[56rem] text-left text-sm">
                <thead className="border-b bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                    <tr>
                        <th className="px-4 py-3">Name</th>
                        <th className="px-4 py-3">Placement</th>
                        <th className="px-4 py-3">Provider</th>
                        <th className="px-4 py-3">Format</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3">Clicks</th>
                        <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {ads.data.length === 0 && <tr><td colSpan={7} className="px-4 py-10 text-center text-slate-500">No ads match these filters. <Link href="/admin/ads/create" className="font-semibold text-[var(--link)] underline underline-offset-2">Create your first ad.</Link></td></tr>}
                    {ads.data.map(ad => {
                        const state = stateOf(ad);

                        return <tr key={ad.id} className="border-b last:border-0">
                            <td className="px-4 py-3">
                                <Link href={`/admin/ads/${ad.id}/edit`} className="font-semibold text-brand-strong hover:text-brand-ink">{ad.name}</Link>
                                <p className="mt-0.5 text-xs text-slate-500">Priority {ad.priority}</p>
                            </td>
                            <td className="px-4 py-3 text-slate-600">{placements.find(placement => placement.id === ad.placement)?.label ?? ad.placement}</td>
                            <td className="px-4 py-3 text-slate-600">{providerLabels[ad.provider] ?? ad.provider}</td>
                            <td className="px-4 py-3 capitalize text-slate-600">{ad.format}</td>
                            <td className="px-4 py-3"><span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${state === 'Active' ? 'bg-emerald-50 text-emerald-800' : state === 'Scheduled' ? 'bg-brand-soft text-brand-ink' : 'bg-slate-100 text-slate-600'}`}>{state}</span></td>
                            <td className="px-4 py-3 tabular-nums text-slate-600">{ad.clicks.toLocaleString()}</td>
                            <td className="px-4 py-3">
                                <div className="flex justify-end gap-2">
                                    <Button asChild variant="outline"><Link href={`/admin/ads/${ad.id}/edit`}>Edit</Link></Button>
                                    <Button variant="outline" onClick={() => toggle(ad)}>{ad.is_active ? 'Deactivate' : 'Activate'}</Button>
                                    <Button variant="outline" onClick={() => remove(ad)}>Delete</Button>
                                </div>
                            </td>
                        </tr>;
                    })}
                </tbody>
            </table>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-slate-600">
            <p>{ads.total === 0 ? 'No ads' : `Showing ${ads.from ?? 0}–${ads.to ?? 0} of ${ads.total}`}</p>
            <div className="flex flex-wrap gap-1">
                {ads.links.map((link, index) => link.url
                    ? <Link key={`${link.label}-${index}`} href={link.url} preserveScroll className={`rounded-lg border px-3 py-1.5 ${link.active ? 'border-brand-secondary bg-brand-secondary text-white' : 'bg-white text-slate-700 hover:bg-slate-50'}`} dangerouslySetInnerHTML={{__html: link.label}}/>
                    : <span key={`${link.label}-${index}`} className="rounded-lg border px-3 py-1.5 text-slate-400" dangerouslySetInnerHTML={{__html: link.label}}/>)}
            </div>
        </div>
    </AdminLayout>;
}
