import {Link} from '@inertiajs/react';
import {Activity, ArrowRight, BarChart3, FileText, Plus, ShieldCheck, Users} from '@/components/icons';
import {AdminPageHeader} from '@/components/admin/admin-page-header';
import {MetricCard} from '@/components/admin/metric-card';
import {Button} from '@/components/ui/button';
import {AdminLayout} from '@/layouts/admin-layout';
import type {AdminIdentity} from '@/types';

type ContentSummary = {total: number; draft: number; published: number; scheduled: number; archived: number};
type TrendDay = {date: string; succeeded: number; failed: number};
type ToolRow = {key: string; name: string; category: string; starts: number; successes: number; failures: number; success_rate: number | null; downloads: number};
type RecentContent = {id: number; type: 'Article' | 'Page'; title: string; status: string; updatedAt: string | null; editUrl: string};
type RecentUser = {id: number; name: string; email: string; verified: boolean; isAdmin: boolean; joinedAt: string | null};

type Overview = {
    kpis: {users: number; newUsers: number; proUsers: number; published: number; drafts: number; scheduled: number; operations: number; successRate: number | null; downloads: number; hasActivity: boolean};
    content: {articles: ContentSummary; pages: ContentSummary};
    activity: {trend: TrendDay[]; topTools: ToolRow[]};
    recent: {content: RecentContent[]; users: RecentUser[]};
};

const number = new Intl.NumberFormat('en');
const dateTime = new Intl.DateTimeFormat('en', {dateStyle: 'medium', timeStyle: 'short'});
const formatDate = (value: string | null) => value ? dateTime.format(new Date(value)) : '—';
const statusLabel = (value: string) => value.replaceAll('_', ' ').replace(/\b\w/g, character => character.toUpperCase());
const statusClass = (value: string) => ({
    published: 'bg-emerald-50 text-emerald-700',
    draft: 'bg-slate-100 text-slate-600',
    scheduled: 'bg-amber-50 text-amber-700',
    archived: 'bg-rose-50 text-rose-700',
}[value] ?? 'bg-slate-100 text-slate-600');

export default function AdminOverview({admin, overview}: {admin: AdminIdentity; overview: Overview}) {
    const {kpis, content, activity, recent} = overview;
    const maxTrend = Math.max(1, ...activity.trend.map(day => day.succeeded + day.failed));
    const successRate = kpis.successRate === null ? 'No completed operations' : `${kpis.successRate}% success rate`;

    return <AdminLayout admin={admin} title="Overview">
        <div className="flex flex-wrap items-start justify-between gap-4">
            <AdminPageHeader title="Overview">Users, content, and tool activity at a glance.</AdminPageHeader>
            <div className="flex flex-wrap gap-2">
                <Button asChild><Link href="/admin/content/articles/create"><Plus aria-hidden="true" size={16}/>New article</Link></Button>
                <Button asChild variant="outline"><Link href="/admin/content/pages/create"><Plus aria-hidden="true" size={16}/>New page</Link></Button>
                <Button asChild variant="outline"><Link href="/admin/analytics"><BarChart3 aria-hidden="true" size={16}/>Analytics</Link></Button>
            </div>
        </div>

        <section aria-label="Key metrics" className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <MetricCard label="Users" value={number.format(kpis.users)} note={`${number.format(kpis.newUsers)} new in the last 7 days`} icon={Users}/>
            <MetricCard label="Active Pro" value={number.format(kpis.proUsers)} note="Users with an active administrative grant" icon={ShieldCheck}/>
            <MetricCard label="Live content" value={number.format(kpis.published)} note={`${number.format(kpis.drafts)} drafts · ${number.format(kpis.scheduled)} scheduled`} icon={FileText}/>
            <MetricCard label="Tool operations (7d)" value={number.format(kpis.operations)} note={`${successRate} · ${number.format(kpis.downloads)} downloads`} icon={Activity}/>
        </section>

        <div className="mt-6 grid gap-6 xl:grid-cols-2">
            <section aria-labelledby="activity-heading" className="rounded-xl border bg-white p-5">
                <div className="flex items-start justify-between gap-3">
                    <div>
                        <h2 id="activity-heading" className="font-semibold text-brand-heading">Tool activity</h2>
                        <p className="mt-1 text-sm text-slate-600">Verified server operations over the last 7 days.</p>
                    </div>
                    <Link href="/admin/analytics" className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-brand-ink hover:text-brand-ink">View analytics<ArrowRight aria-hidden="true" size={15}/></Link>
                </div>

                {kpis.hasActivity ? <>
                    <div className="mt-5 space-y-2" role="img" aria-label="Daily operation outcomes; exact values are listed beside each bar">
                        {activity.trend.map(day => <div key={day.date} className="grid grid-cols-[6.5rem_minmax(0,1fr)_4rem] items-center gap-3 text-xs">
                            <span className="tabular-nums text-slate-600">{day.date}</span>
                            <div className="flex h-3 overflow-hidden rounded-full bg-slate-100"><span className="bg-emerald-600" style={{width: `${day.succeeded / maxTrend * 100}%`}}/><span className="bg-rose-600" style={{width: `${day.failed / maxTrend * 100}%`}}/></div>
                            <span className="text-right tabular-nums text-slate-600">{day.succeeded} / {day.failed}</span>
                        </div>)}
                    </div>
                    <div className="mt-6 border-t pt-4">
                        <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">Top tools</h3>
                        {activity.topTools.length > 0 ? <ul className="mt-3 space-y-2">{activity.topTools.map(tool => <li key={tool.key} className="flex items-center justify-between gap-4 text-sm"><span className="min-w-0 truncate font-medium text-slate-700">{tool.name}</span><span className="shrink-0 tabular-nums text-slate-500">{number.format(tool.starts)} operations</span></li>)}</ul> : <p className="mt-2 text-sm text-slate-500">No tool operations recorded in this period.</p>}
                    </div>
                </> : <div className="mt-5 rounded-lg border border-dashed p-6 text-center"><p className="font-semibold text-brand-strong">No tool operations in the last 7 days</p><p className="mt-1 text-sm text-slate-600">Server-processed tool runs appear here once they are recorded.</p></div>}
            </section>

            <section aria-labelledby="content-heading" className="rounded-xl border bg-white p-5">
                <h2 id="content-heading" className="font-semibold text-brand-heading">Content pipeline</h2>
                <p className="mt-1 text-sm text-slate-600">Publishing state for articles and standalone pages.</p>
                <div className="mt-5 grid gap-4">
                    <ContentRow label="Articles" summary={content.articles} href="/admin/content/articles"/>
                    <ContentRow label="Pages" summary={content.pages} href="/admin/content/pages"/>
                </div>
            </section>
        </div>

        <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
            <section aria-labelledby="recent-content-heading" className="overflow-hidden rounded-xl border bg-white">
                <div className="flex items-center justify-between gap-3 border-b p-5">
                    <div>
                        <h2 id="recent-content-heading" className="font-semibold text-brand-heading">Recent content</h2>
                        <p className="mt-1 text-sm text-slate-600">Latest articles and pages by update time.</p>
                    </div>
                    <Link href="/admin/content/articles" className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-brand-ink hover:text-brand-ink">All content<ArrowRight aria-hidden="true" size={15}/></Link>
                </div>
                {recent.content.length > 0 ? <div className="overflow-x-auto"><table className="w-full min-w-[40rem] text-left text-sm">
                    <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-5 py-3">Type</th><th className="px-4 py-3">Title</th><th className="px-4 py-3">Status</th><th className="px-5 py-3">Updated</th></tr></thead>
                    <tbody className="divide-y">{recent.content.map(item => <tr key={`${item.type}-${item.id}`}>
                        <td className="px-5 py-3 text-slate-500">{item.type}</td>
                        <td className="px-4 py-3"><Link href={item.editUrl} className="font-medium text-brand-strong hover:text-brand-ink">{item.title}</Link></td>
                        <td className="px-4 py-3"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusClass(item.status)}`}>{statusLabel(item.status)}</span></td>
                        <td className="whitespace-nowrap px-5 py-3 text-slate-500">{formatDate(item.updatedAt)}</td>
                    </tr>)}</tbody>
                </table></div> : <div className="p-6"><p className="font-semibold text-brand-strong">No content yet</p><p className="mt-1 text-sm text-slate-600"><Link href="/admin/content/articles/create" className="font-semibold text-brand-ink">Create an article</Link> or <Link href="/admin/content/pages/create" className="font-semibold text-brand-ink">create a page</Link> to get started.</p></div>}
            </section>

            <section aria-labelledby="new-users-heading" className="rounded-xl border bg-white p-5">
                <div className="flex items-center justify-between gap-3">
                    <h2 id="new-users-heading" className="font-semibold text-brand-heading">New users</h2>
                    <Link href="/admin/users" className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-brand-ink hover:text-brand-ink">All users<ArrowRight aria-hidden="true" size={15}/></Link>
                </div>
                {recent.users.length > 0 ? <ul className="mt-4 divide-y">{recent.users.map(member => <li key={member.id} className="py-3 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0"><p className="truncate text-sm font-medium text-brand-strong">{member.name}</p><p className="truncate text-xs text-slate-500">{member.email}</p></div>
                        <div className="flex shrink-0 flex-wrap justify-end gap-1">{member.isAdmin && <span className="rounded-full bg-brand-soft px-2 py-1 text-[11px] font-semibold text-brand-ink">Admin</span>}{!member.verified && <span className="rounded-full bg-amber-50 px-2 py-1 text-[11px] font-semibold text-amber-700">Unverified</span>}</div>
                    </div>
                    <p className="mt-1 text-xs text-slate-400">Joined {formatDate(member.joinedAt)}</p>
                </li>)}</ul> : <p className="mt-4 text-sm text-slate-500">No users yet.</p>}
            </section>
        </div>
    </AdminLayout>;
}

function ContentRow({label, summary, href}: {label: string; summary: ContentSummary; href: string}) {
    return <div className="rounded-lg border p-4">
        <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-semibold text-brand-strong">{label}</p>
            <Link href={href} className="text-xs font-semibold text-brand-ink hover:text-brand-ink">{number.format(summary.total)} total</Link>
        </div>
        <dl className="mt-3 grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
            <Count label="Draft" value={summary.draft}/>
            <Count label="Published" value={summary.published}/>
            <Count label="Scheduled" value={summary.scheduled}/>
            <Count label="Archived" value={summary.archived}/>
        </dl>
    </div>;
}

function Count({label, value}: {label: string; value: number}) {
    return <div className="rounded-md bg-slate-50 px-3 py-2"><dt className="text-slate-500">{label}</dt><dd className="mt-0.5 text-sm font-semibold tabular-nums text-brand-strong">{number.format(value)}</dd></div>;
}
