import {Link, router} from '@inertiajs/react';
import {Star} from '@/components/icons';
import {useState, type FormEvent} from 'react';
import {Button} from '@/components/ui/button';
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
    const positiveShare = summary.total > 0 ? Math.round((positive / summary.total) * 100) : 0;

    return <AdminLayout admin={admin} title="Feedback">
        <h1 className="text-2xl font-bold text-brand-heading">Feedback</h1>
        <p className="mt-1 text-sm text-slate-600">Ratings and comments submitted from completed PDF tools. Comments are optional.</p>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <section className="rounded-xl border bg-white p-5">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Total responses</p>
                <p className="mt-1 text-2xl font-bold text-brand-strong">{summary.total}</p>
            </section>
            <section className="rounded-xl border bg-white p-5">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Average rating</p>
                <p className="mt-1 flex items-center gap-2 text-2xl font-bold text-brand-strong">{summary.average.toFixed(1)}<Star aria-hidden="true" size={18} className="fill-brand-accent text-brand-accent"/></p>
            </section>
            <section className="rounded-xl border bg-white p-5">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">4 or 5 stars</p>
                <p className="mt-1 text-2xl font-bold text-brand-strong">{positiveShare}%</p>
            </section>
        </div>

        <div className="mt-6 flex flex-col gap-4 rounded-xl border bg-white p-4 lg:flex-row lg:items-end">
            <form onSubmit={search} className="flex min-w-0 flex-1 items-end gap-2">
                <label htmlFor="feedback-search" className="sr-only">Search comments</label>
                <Input id="feedback-search" type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search comments"/>
                <Button type="submit" variant="outline">Search</Button>
            </form>
            <div className="w-full shrink-0 lg:w-56">
                <SelectField id="feedback-tool" label="Tool" value={filters.tool || 'all'} onValueChange={value => applyFilters({tool: value === 'all' ? '' : value})} options={[{value: 'all', label: 'All tools'}, ...tools]}/>
            </div>
            <div className="w-full shrink-0 lg:w-44">
                <SelectField id="feedback-rating" label="Rating" value={filters.rating === '' ? 'all' : String(filters.rating)} onValueChange={value => applyFilters({rating: value === 'all' ? '' : Number(value)})} options={[{value: 'all', label: 'All ratings'}, ...['5', '4', '3', '2', '1'].map(value => ({value, label: `${value} stars`}))]}/>
            </div>
        </div>

        <div className="mt-6 overflow-x-auto rounded-xl border bg-white">
            <table className="w-full min-w-[48rem] text-left text-sm">
                <thead className="border-b bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                    <tr>
                        <th className="px-4 py-3">Tool</th>
                        <th className="px-4 py-3">Rating</th>
                        <th className="px-4 py-3">Comment</th>
                        <th className="px-4 py-3">Received</th>
                        <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {feedback.data.length === 0 && <tr><td colSpan={5} className="px-4 py-10 text-center text-slate-500">{hasFilters ? <>No feedback matches these filters. <Link href="/admin/feedback" className="font-semibold text-[var(--link)] underline underline-offset-2">Clear filters</Link></> : 'No feedback yet. Ratings submitted from completed tools will appear here.'}</td></tr>}
                    {feedback.data.map(item => <tr key={item.id} className="border-b last:border-0">
                        <td className="px-4 py-3"><span className="font-semibold text-brand-strong">{toolLabels[item.tool] ?? item.tool}</span><p className="mt-0.5 text-xs text-slate-500">{item.tool}</p></td>
                        <td className="px-4 py-3">
                            <span className="inline-flex items-center gap-0.5" aria-label={`${item.rating} out of 5 stars`}>
                                {[1, 2, 3, 4, 5].map(value => <Star key={value} aria-hidden="true" size={14} className={value <= item.rating ? 'fill-brand-accent text-brand-accent' : 'text-slate-300'}/>)}
                            </span>
                        </td>
                        <td className="max-w-md px-4 py-3 text-slate-700">{item.comment ? <span className="break-words">{item.comment}</span> : <span className="text-slate-400">No comment</span>}</td>
                        <td className="whitespace-nowrap px-4 py-3 text-slate-600">{item.created_at ? dateTime.format(new Date(item.created_at)) : '—'}</td>
                        <td className="px-4 py-3 text-right"><Button type="button" variant="outline" size="sm" onClick={() => destroy(item)}>Remove</Button></td>
                    </tr>)}
                </tbody>
            </table>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-slate-600">
            <p>{feedback.total === 0 ? 'No feedback' : `Showing ${feedback.from ?? 0}–${feedback.to ?? 0} of ${feedback.total}`}</p>
            <div className="flex flex-wrap gap-1">
                {feedback.links.map((link, index) => link.url
                    ? <Link key={`${link.label}-${index}`} href={link.url} preserveScroll className={`rounded-lg border px-3 py-1.5 ${link.active ? 'border-brand-secondary bg-brand-secondary text-white' : 'bg-white text-slate-700 hover:bg-slate-50'}`} dangerouslySetInnerHTML={{__html: link.label}}/>
                    : <span key={`${link.label}-${index}`} className="rounded-lg border px-3 py-1.5 text-slate-400" dangerouslySetInnerHTML={{__html: link.label}}/>)}
            </div>
        </div>
    </AdminLayout>;
}
