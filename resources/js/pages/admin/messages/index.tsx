import {Link, router} from '@inertiajs/react';
import {useState, type FormEvent} from 'react';
import {Button} from '@/components/ui/button';
import {Input} from '@/components/ui/input';
import {SelectField} from '@/components/ui/select-field';
import {AdminLayout} from '@/layouts/admin-layout';
import type {AdminIdentity} from '@/types';

type MessageRow = {
    id: number;
    name: string;
    email: string;
    subject: string;
    status: string;
    created_at: string | null;
};

type Paginator = {
    data: MessageRow[];
    links: {url: string | null; label: string; active: boolean}[];
    from: number | null;
    to: number | null;
    total: number;
};

type Props = {
    admin: AdminIdentity;
    messages: Paginator;
    filters: {status: string; q: string};
    counts: {new: number};
};

const statusLabels: Record<string, string> = {
    new: 'New',
    read: 'Read',
    replied: 'Replied',
    archived: 'Archived',
};

const statusStyles: Record<string, string> = {
    new: 'bg-brand-soft text-brand-ink',
    read: 'bg-slate-100 text-slate-600',
    replied: 'bg-emerald-50 text-emerald-800',
    archived: 'bg-amber-50 text-amber-800',
};

const dateTime = new Intl.DateTimeFormat('en', {dateStyle: 'medium', timeStyle: 'short'});

export default function MessagesIndex({admin, messages, filters, counts}: Props) {
    const [query, setQuery] = useState(filters.q);

    const applyStatus = (value: string) => {
        router.get('/admin/messages', {status: value === 'all' ? '' : value, q: query.trim()}, {preserveState: true, preserveScroll: true, replace: true});
    };

    const search = (event: FormEvent) => {
        event.preventDefault();
        router.get('/admin/messages', {status: filters.status, q: query.trim()}, {preserveState: true, preserveScroll: true, replace: true});
    };

    const hasFilters = filters.status !== '' || filters.q !== '';

    return <AdminLayout admin={admin} title="Messages">
        <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
                <h1 className="text-2xl font-bold text-brand-heading">Messages</h1>
                <p className="mt-1 text-sm text-slate-600">{counts.new > 0 ? `${counts.new} unread ${counts.new === 1 ? 'message' : 'messages'}.` : 'No unread messages.'} Replies are sent from your own mail client.</p>
            </div>
        </div>

        <div className="mt-6 flex flex-col gap-4 rounded-xl border bg-white p-4 lg:flex-row lg:items-end">
            <form onSubmit={search} className="flex min-w-0 flex-1 items-end gap-2">
                <label htmlFor="message-search" className="sr-only">Search messages</label>
                <Input id="message-search" type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search by name, email, or subject"/>
                <Button type="submit" variant="outline">Search</Button>
            </form>
            <div className="w-full shrink-0 lg:w-56">
                <SelectField id="message-status" label="Status" value={filters.status || 'all'} onValueChange={applyStatus} options={[{value: 'all', label: 'All messages'}, {value: 'new', label: 'New'}, {value: 'read', label: 'Read'}, {value: 'replied', label: 'Replied'}, {value: 'archived', label: 'Archived'}]}/>
            </div>
        </div>

        <div className="mt-6 overflow-x-auto rounded-xl border bg-white">
            <table className="w-full min-w-[46rem] text-left text-sm">
                <thead className="border-b bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                    <tr>
                        <th className="px-4 py-3">Submitter</th>
                        <th className="px-4 py-3">Subject</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3">Received</th>
                        <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {messages.data.length === 0 && <tr><td colSpan={5} className="px-4 py-10 text-center text-slate-500">{hasFilters ? <>No messages match these filters. <Link href="/admin/messages" className="font-semibold text-[var(--link)] underline underline-offset-2">Clear filters</Link></> : 'No messages yet. Messages sent through the contact form will appear here.'}</td></tr>}
                    {messages.data.map(message => {
                        const status = statusLabels[message.status] ?? message.status;

                        return <tr key={message.id} className="border-b last:border-0">
                            <td className="px-4 py-3">
                                <Link href={`/admin/messages/${message.id}`} className="font-semibold text-brand-strong hover:text-brand-ink">{message.name}</Link>
                                <p className="mt-0.5 truncate text-xs text-slate-500">{message.email}</p>
                            </td>
                            <td className="max-w-xs px-4 py-3">
                                <Link href={`/admin/messages/${message.id}`} className="block truncate text-slate-700 hover:text-brand-ink">{message.subject}</Link>
                            </td>
                            <td className="px-4 py-3"><span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusStyles[message.status] ?? 'bg-slate-100 text-slate-600'}`}>{status}</span></td>
                            <td className="px-4 py-3 text-slate-600">{message.created_at ? dateTime.format(new Date(message.created_at)) : '—'}</td>
                            <td className="px-4 py-3 text-right"><Button asChild variant="outline" size="sm"><Link href={`/admin/messages/${message.id}`}>View</Link></Button></td>
                        </tr>;
                    })}
                </tbody>
            </table>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-slate-600">
            <p>{messages.total === 0 ? 'No messages' : `Showing ${messages.from ?? 0}–${messages.to ?? 0} of ${messages.total}`}</p>
            <div className="flex flex-wrap gap-1">
                {messages.links.map((link, index) => link.url
                    ? <Link key={`${link.label}-${index}`} href={link.url} preserveScroll className={`rounded-lg border px-3 py-1.5 ${link.active ? 'border-brand-secondary bg-brand-secondary text-white' : 'bg-white text-slate-700 hover:bg-slate-50'}`} dangerouslySetInnerHTML={{__html: link.label}}/>
                    : <span key={`${link.label}-${index}`} className="rounded-lg border px-3 py-1.5 text-slate-400" dangerouslySetInnerHTML={{__html: link.label}}/>)}
            </div>
        </div>
    </AdminLayout>;
}
