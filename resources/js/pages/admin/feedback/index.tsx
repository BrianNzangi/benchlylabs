import {Link, router} from '@inertiajs/react';
import {CheckCircle2, CircleAlert, Message01, Search, Star, Trash2, Wrench} from '@/components/icons';
import {useState, type FormEvent} from 'react';
import {AdminButton, AdminEmptyState, AdminPageHeader, AdminPagination, IdentityCell, MiniBars, RowActions, SectionCard, SummaryCard, SummaryStrip} from '@/components/admin/admin-ui';
import {Input} from '@/components/ui/input';
import {SelectField} from '@/components/ui/select-field';
import {AdminLayout} from '@/layouts/admin-layout';
import type {AdminIdentity} from '@/types';

type FeedbackRow = {
    id: number;
    tool: string;
    rating: number;
    comment: string | null;
    created_at: string | null;
};

type Paginator = {
    data: FeedbackRow[];
    links: {url: string | null; label: string; active: boolean}[];
    from: number | null;
    to: number | null;
    total: number;
};

type Props = {
    admin: AdminIdentity;
    feedback: Paginator;
    tools: {value: string; label: string}[];
    filters: {tool: string; rating: number | ''; q: string};
    summary: {total: number; average: number; distribution: Record<string, number>};
};

const dateTime = new Intl.DateTimeFormat('en', {dateStyle: 'medium', timeStyle: 'short'});

export default function FeedbackIndex({admin, feedback, tools, filters, summary}: Props) {
    const [query, setQuery] = useState(filters.q);

    const applyFilters = (next: {tool?: string; rating?: number | ''; q?: string}) => {
        router.get('/admin/feedback', {
            tool: next.tool ?? filters.tool,
            rating: String(next.rating ?? filters.rating),
            q: next.q ?? query.trim(),
        }, {preserveState: true, preserveScroll: true, replace: true});
    };

    const search = (event: FormEvent) => {
        event.preventDefault();
        applyFilters({q: query.trim()});
    };

    const destroy = (item: FeedbackRow) => {
        if (!window.confirm(`Remove this ${item.rating}-star feedback?`)) {
            return;
        }

        router.delete(`/admin/feedback/${item.id}`, {preserveScroll: true});
    };

    const hasFilters = filters.tool !== '' || filters.rating !== '' || filters.q !== '';
    const toolLabels = Object.fromEntries(tools.map(tool => [tool.value, tool.label]));
    const positive = (summary.distribution['4'] ?? 0) + (summary.distribution['5'] ?? 0);
    const critical = (summary.distribution['1'] ?? 0) + (summary.distribution['2'] ?? 0);
    const positiveShare = summary.total > 0 ? Math.round((positive / summary.total) * 100) : 0;
    const criticalShare = summary.total > 0 ? Math.round((critical / summary.total) * 100) : 0;

    return <AdminLayout admin={admin} title="Feedback">
        <AdminPageHeader title="Feedback" description="Ratings and comments submitted from completed PDF tools. Comments are optional."/>

        <SectionCard
            className="mt-4"
            headingId="feedback-table-heading"
            title="Tool feedback"
            description={`${feedback.total} ${feedback.total === 1 ? 'response' : 'responses'} matching the current view`}
            actions={feedback.total > 0 && <span className="text-[11px] text-[var(--admin-text-muted)]">Showing {feedback.from ?? 0}–{feedback.to ?? 0}</span>}
        >
            <div className="p-3 sm:p-4">
                <SummaryStrip>
                    <SummaryCard label="Total responses" value={summary.total.toLocaleString()} note="From completed PDF tools" icon={Message01} tone="blue"/>
                    <SummaryCard label="Average rating" value={summary.average.toFixed(1)} note="Out of 5 stars" icon={Star} tone="amber" visual={<MiniBars values={[1, 2, 3, 4, 5].map(value => summary.distribution[String(value)] ?? 0)} tone="amber"/>}/>
                    <SummaryCard label="4 or 5 stars" value={`${positiveShare}%`} note={`${positive.toLocaleString()} positive ratings`} icon={CheckCircle2} tone="green"/>
                    <SummaryCard label="1 or 2 stars" value={`${criticalShare}%`} note={`${critical.toLocaleString()} low ratings`} icon={CircleAlert} tone={critical > 0 ? 'red' : 'neutral'}/>
                </SummaryStrip>
            </div>

            <div className="flex flex-wrap items-center gap-2 border-y border-[var(--admin-border)] bg-[var(--admin-panel-muted)] px-3 py-2.5 sm:px-4">
                <form onSubmit={search} className="flex min-w-0 flex-1 basis-56 items-center gap-2 sm:max-w-sm">
                    <label htmlFor="feedback-search" className="sr-only">Search comments</label>
                    <span className="relative min-w-0 flex-1">
                        <Search aria-hidden="true" size={15} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--admin-text-muted)]"/>
                        <Input id="feedback-search" type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search comments" className="h-9 min-h-0 py-1.5 pl-8 text-[13px]"/>
                    </span>
                    <AdminButton type="submit" variant="outline">Search</AdminButton>
                </form>
                <SelectField ariaLabel="Tool" value={filters.tool || 'all'} onValueChange={value => applyFilters({tool: value === 'all' ? '' : value})} triggerClassName="h-9 min-h-0 py-1.5 text-[13px]" className="w-[9.5rem] shrink-0" options={[{value: 'all', label: 'All tools'}, ...tools]}/>
                <SelectField ariaLabel="Rating" value={filters.rating === '' ? 'all' : String(filters.rating)} onValueChange={value => applyFilters({rating: value === 'all' ? '' : Number(value)})} triggerClassName="h-9 min-h-0 py-1.5 text-[13px]" className="w-[7.5rem] shrink-0" options={[{value: 'all', label: 'All ratings'}, ...['5', '4', '3', '2', '1'].map(value => ({value, label: `${value} stars`}))]}/>
            </div>

            {feedback.data.length === 0
                ? <AdminEmptyState
                    icon={Message01}
                    title={hasFilters ? 'No feedback matches these filters.' : 'No feedback yet.'}
                    description={hasFilters ? 'Clear the filters to see all feedback.' : 'Ratings submitted from completed tools will appear here.'}
                    action={hasFilters ? <Link href="/admin/feedback" className="text-xs font-medium text-[var(--admin-accent)] hover:underline">Clear filters</Link> : undefined}
                />
                : <div className="admin-table-scroll">
                    <table className="admin-table min-w-[54rem] text-left">
                        <thead>
                            <tr>
                                <th>Tool</th>
                                <th>Rating</th>
                                <th>Comment</th>
                                <th>Received</th>
                                <th className="text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>{feedback.data.map(item => <tr key={item.id}>
                            <th scope="row" className="max-w-56">
                                <IdentityCell name={toolLabels[item.tool] ?? item.tool} meta={item.tool} icon={Wrench} tone="blue"/>
                            </th>
                            <td>
                                <span className="inline-flex items-center gap-0.5" aria-label={`${item.rating} out of 5 stars`}>
                                    {[1, 2, 3, 4, 5].map(value => <Star key={value} aria-hidden="true" size={13} className={value <= item.rating ? 'fill-[var(--admin-chart-warning)] text-[var(--admin-chart-warning)]' : 'text-[var(--admin-text-faint)]'}/>)}
                                </span>
                            </td>
                            <td className="max-w-lg">{item.comment ? <span className="line-clamp-2 text-xs leading-5 text-[var(--admin-text-secondary)]">{item.comment}</span> : <span className="text-xs italic text-[var(--admin-text-faint)]">No comment</span>}</td>
                            <td className="whitespace-nowrap text-xs text-[var(--admin-text-muted)]">{item.created_at ? dateTime.format(new Date(item.created_at)) : '—'}</td>
                            <td className="text-right">
                                <RowActions label={`Actions for ${toolLabels[item.tool] ?? item.tool} feedback`} actions={[{label: 'Remove feedback', icon: Trash2, tone: 'danger', onClick: () => destroy(item)}]}/>
                            </td>
                        </tr>)}</tbody>
                    </table>
                </div>}

            <AdminPagination label="Feedback pagination" links={feedback.links} summary={feedback.total === 0 ? 'No feedback' : `Showing ${feedback.from ?? 0}–${feedback.to ?? 0} of ${feedback.total}`}/>
        </SectionCard>
    </AdminLayout>;
}
