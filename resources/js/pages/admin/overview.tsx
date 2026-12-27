import {Link} from '@inertiajs/react';
import {Activity, ArrowRight, BarChart3, FileText, Plus, ShieldCheck, Users} from '@/components/icons';
import {AdminButton, AdminEmptyState, AdminMeter, AdminPageHeader, IdentityCell, MiniBars, SectionCard, SummaryCard, SummaryStrip, type AdminTone} from '@/components/admin/admin-ui';
import {StatusBadge, type StatusTone} from '@/components/admin/status-badge';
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
const shortDate = new Intl.DateTimeFormat('en', {month: 'short', day: 'numeric'});
const formatDate = (value: string | null) => value ? dateTime.format(new Date(value)) : '—';
const dayLabel = (value: string) => {
    const [year, month, day] = value.split('-').map(Number);

    return shortDate.format(new Date(year, month - 1, day));
};
const statusLabel = (value: string) => value.replaceAll('_', ' ').replace(/\b\w/g, character => character.toUpperCase());
const statusTones: Record<string, StatusTone> = {
    published: 'green',
    draft: 'slate',
    scheduled: 'amber',
    archived: 'rose',
};

export default function AdminOverview({admin, overview}: {admin: AdminIdentity; overview: Overview}) {
    const {kpis, content, activity, recent} = overview;
    const maxTrend = Math.max(1, ...activity.trend.map(day => day.succeeded + day.failed));
    const successRate = kpis.successRate === null ? 'No completed operations' : `${kpis.successRate}% success rate`;
    const successTone: AdminTone = kpis.successRate === null ? 'neutral' : kpis.successRate >= 95 ? 'green' : kpis.successRate >= 85 ? 'amber' : 'red';

    return <AdminLayout admin={admin} title="Overview">
        <AdminPageHeader
            title="Overview"
            description="Users, content, and tool activity at a glance."
            actions={<>
                <AdminButton asChild><Link href="/admin/content/articles/create"><Plus aria-hidden="true" size={15}/>New article</Link></AdminButton>
                <AdminButton asChild variant="outline"><Link href="/admin/content/pages/create"><Plus aria-hidden="true" size={15}/>New page</Link></AdminButton>
                <AdminButton asChild variant="outline"><Link href="/admin/analytics"><BarChart3 aria-hidden="true" size={15}/>Analytics</Link></AdminButton>
            </>}
        />

        <SummaryStrip className="mt-4">
            <SummaryCard label="Users" value={number.format(kpis.users)} note={`${number.format(kpis.newUsers)} new in the last 7 days`} icon={Users} tone="neutral"/>
            <SummaryCard label="Active Pro" value={number.format(kpis.proUsers)} note="Administrative grants active now" icon={ShieldCheck} tone="violet"/>
            <SummaryCard label="Live content" value={number.format(kpis.published)} note={`${number.format(kpis.drafts)} drafts · ${number.format(kpis.scheduled)} scheduled`} icon={FileText} tone="blue"/>
            <SummaryCard label="Tool operations (7d)" value={number.format(kpis.operations)} note={`${successRate} · ${number.format(kpis.downloads)} downloads`} icon={Activity} tone={successTone} visual={<MiniBars values={activity.trend.map(day => day.succeeded + day.failed)} tone="green"/>}/>
        </SummaryStrip>

        <div className="mt-3 grid gap-3 xl:grid-cols-[minmax(0,1.55fr)_minmax(19rem,0.75fr)]">
            <SectionCard
                headingId="activity-heading"
                title="Tool operations"
                description="Verified server operations over the last 7 days."
                actions={<Link href="/admin/analytics" className="inline-flex items-center gap-1 text-xs font-medium text-[var(--admin-text-secondary)] transition hover:text-[var(--admin-text)]">View analytics<ArrowRight aria-hidden="true" size={14}/></Link>}
                bodyClassName="p-4 sm:p-5"
            >
                {kpis.hasActivity ? <>
                    <div className="flex items-center justify-between gap-3">
                        <div>
                            <p className="text-[11px] font-medium text-[var(--admin-text-muted)]">Daily completed operations</p>
                            <p className="mt-1 text-lg font-semibold tabular-nums text-[var(--admin-text)]">{number.format(kpis.operations)}</p>
                        </div>
                        <div className="flex items-center gap-3 text-[11px] text-[var(--admin-text-muted)]">
                            <span className="inline-flex items-center gap-1.5"><i className="size-1.5 rounded-full" style={{backgroundColor: 'var(--admin-chart-success)'}}/>Succeeded</span>
                            <span className="inline-flex items-center gap-1.5"><i className="size-1.5 rounded-full" style={{backgroundColor: 'var(--admin-chart-danger)'}}/>Failed</span>
                        </div>
                    </div>

                    <div className="mt-4 grid grid-cols-7 gap-2 sm:gap-3" role="img" aria-label="Daily operation outcomes; exact totals are listed beneath each bar">
                        {activity.trend.map(day => {
                            const total = day.succeeded + day.failed;
                            const height = total > 0 ? Math.max(5, (total / maxTrend) * 100) : 0;

                            return <div key={day.date} className="flex min-w-0 flex-col items-center justify-end gap-1.5">
                                <div className="flex h-32 w-full items-end justify-center rounded-md bg-[var(--admin-panel-muted)]">
                                    <div className="flex w-full max-w-10 flex-col-reverse overflow-hidden rounded-t-md" style={{height: `${height}%`}}>
                                        {day.succeeded > 0 && <span style={{flexGrow: day.succeeded, backgroundColor: 'var(--admin-chart-success)'}}/>}
                                        {day.failed > 0 && <span style={{flexGrow: day.failed, backgroundColor: 'var(--admin-chart-danger)'}}/>}
                                    </div>
                                </div>
                                <span className="whitespace-nowrap text-[10px] text-[var(--admin-text-muted)]">{dayLabel(day.date)}</span>
                                <span className="text-[10px] tabular-nums text-[var(--admin-text-secondary)]">{number.format(total)}</span>
                            </div>;
                        })}
                    </div>

                    <div className="mt-5 border-t border-[var(--admin-border)] pt-4">
                        <div className="flex items-center justify-between gap-3">
                            <h3 className="text-[11px] font-semibold text-[var(--admin-text-muted)]">Top tools</h3>
                            <span className="text-[11px] text-[var(--admin-text-faint)]">by operations</span>
                        </div>
                        {activity.topTools.length > 0
                            ? <ul className="mt-2 divide-y divide-[var(--admin-border)]">{activity.topTools.map(tool => {
                                const rateTone: AdminTone = tool.success_rate === null ? 'neutral' : tool.success_rate >= 95 ? 'green' : tool.success_rate >= 85 ? 'amber' : 'red';

                                return <li key={tool.key} className="grid grid-cols-[minmax(0,1fr)_5.5rem] items-center gap-3 py-2 first:pt-1 last:pb-0 sm:grid-cols-[minmax(0,1fr)_7rem_5.5rem]">
                                    <div className="min-w-0">
                                        <p className="truncate text-[13px] font-medium text-[var(--admin-text)]">{tool.name}</p>
                                        <p className="truncate text-[11px] text-[var(--admin-text-muted)]">{tool.category}</p>
                                    </div>
                                    <div className="hidden items-center gap-2 sm:flex">
                                        <AdminMeter value={tool.success_rate ?? 0} tone={rateTone} className="flex-1"/>
                                        <span className="w-9 text-right text-[11px] tabular-nums text-[var(--admin-text-muted)]">{tool.success_rate === null ? '—' : `${tool.success_rate}%`}</span>
                                    </div>
                                    <span className="text-right text-xs font-medium tabular-nums text-[var(--admin-text-secondary)]">{number.format(tool.starts)} ops</span>
                                </li>;
                            })}</ul>
                            : <p className="mt-2 text-xs text-[var(--admin-text-muted)]">No tool operations recorded in this period.</p>}
                    </div>
                </> : <AdminEmptyState title="No tool operations in the last 7 days" description="Server-processed tool runs appear here once they are recorded."/>}
            </SectionCard>

            <SectionCard headingId="content-heading" title="Content pipeline" description="Publishing state for articles and standalone pages." bodyClassName="grid gap-3 p-4">
                <ContentRow label="Articles" summary={content.articles} href="/admin/content/articles"/>
                <ContentRow label="Pages" summary={content.pages} href="/admin/content/pages"/>
            </SectionCard>
        </div>

        <div className="mt-3 grid gap-3 xl:grid-cols-[minmax(0,1.55fr)_minmax(19rem,0.75fr)]">
            <SectionCard
                headingId="recent-content-heading"
                title="Recent content"
                description="Latest articles and pages by update time."
                actions={<Link href="/admin/content/articles" className="inline-flex items-center gap-1 text-xs font-medium text-[var(--admin-text-secondary)] transition hover:text-[var(--admin-text)]">All content<ArrowRight aria-hidden="true" size={14}/></Link>}
            >
                {recent.content.length > 0
                    ? <div className="admin-table-scroll">
                        <table className="admin-table min-w-[36rem] text-left">
                            <thead><tr><th>Type</th><th>Title</th><th>Status</th><th>Updated</th></tr></thead>
                            <tbody>{recent.content.map(item => <tr key={`${item.type}-${item.id}`}>
                                <td><StatusBadge tone={item.type === 'Article' ? 'blue' : 'violet'}>{item.type}</StatusBadge></td>
                                <th scope="row"><Link href={item.editUrl} className="block max-w-72 truncate font-medium text-[var(--admin-text)] transition hover:text-[var(--admin-accent)]">{item.title}</Link></th>
                                <td><StatusBadge tone={statusTones[item.status] ?? 'slate'} dot>{statusLabel(item.status)}</StatusBadge></td>
                                <td className="whitespace-nowrap text-xs text-[var(--admin-text-muted)]">{formatDate(item.updatedAt)}</td>
                            </tr>)}</tbody>
                        </table>
                    </div>
                    : <AdminEmptyState icon={FileText} title="No content yet" description={<><Link href="/admin/content/articles/create" className="font-medium text-[var(--admin-accent)]">Create an article</Link> or <Link href="/admin/content/pages/create" className="font-medium text-[var(--admin-accent)]">create a page</Link> to get started.</>}/>}
            </SectionCard>

            <SectionCard
                headingId="new-users-heading"
                title="New users"
                actions={<Link href="/admin/users" className="inline-flex items-center gap-1 text-xs font-medium text-[var(--admin-text-secondary)] transition hover:text-[var(--admin-text)]">All users<ArrowRight aria-hidden="true" size={14}/></Link>}
            >
                {recent.users.length > 0
                    ? <ul className="divide-y divide-[var(--admin-border)]">{recent.users.map(member => <li key={member.id} className="flex items-center justify-between gap-3 px-4 py-2.5 sm:px-5">
                        <IdentityCell name={member.name} meta={member.email} href={`/admin/users/${member.id}`}/>
                        <div className="flex shrink-0 flex-wrap justify-end gap-1">
                            {member.isAdmin && <StatusBadge tone="violet">Admin</StatusBadge>}
                            {!member.verified && <StatusBadge tone="amber" dot>Unverified</StatusBadge>}
                        </div>
                    </li>)}</ul>
                    : <p className="px-4 py-6 text-xs text-[var(--admin-text-muted)]">No users yet.</p>}
            </SectionCard>
        </div>
    </AdminLayout>;
}

function ContentRow({label, summary, href}: {label: string; summary: ContentSummary; href: string}) {
    const total = Math.max(1, summary.total);
    const segments = [
        {key: 'published', value: summary.published, color: 'var(--admin-chart-success)'},
        {key: 'scheduled', value: summary.scheduled, color: 'var(--admin-chart-warning)'},
        {key: 'draft', value: summary.draft, color: 'var(--admin-text-faint)'},
        {key: 'archived', value: summary.archived, color: 'var(--admin-chart-danger)'},
    ];

    return <div className="rounded-lg border border-[var(--admin-border)] bg-[var(--admin-panel-muted)] p-3">
        <div className="flex items-center justify-between gap-3">
            <p className="text-[13px] font-semibold text-[var(--admin-text)]">{label}</p>
            <Link href={href} className="text-[11px] font-medium text-[var(--admin-text-secondary)] transition hover:text-[var(--admin-accent)]">{number.format(summary.total)} total</Link>
        </div>
        <div className="mt-2.5 flex h-1.5 overflow-hidden rounded-full bg-[var(--admin-border)]" aria-hidden="true">
            {segments.map(segment => segment.value > 0 && <span key={segment.key} style={{width: `${(segment.value / total) * 100}%`, backgroundColor: segment.color}}/>)}
        </div>
        <dl className="mt-3 grid grid-cols-4 gap-2">
            {[['Published', summary.published], ['Draft', summary.draft], ['Scheduled', summary.scheduled], ['Archived', summary.archived]].map(([caption, value]) => <div key={caption}>
                <dt className="truncate text-[10px] text-[var(--admin-text-muted)]">{caption}</dt>
                <dd className="mt-0.5 text-xs font-semibold tabular-nums text-[var(--admin-text)]">{number.format(Number(value))}</dd>
            </div>)}
        </dl>
    </div>;
}
