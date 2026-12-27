import {Link, router, usePage} from '@inertiajs/react';
import {Archive, CheckCheck, Mail, Message01, Search, UserRound} from '@/components/icons';
import {useState, type FormEvent} from 'react';
import {AdminButton, AdminEmptyState, AdminPageHeader, AdminPagination, IdentityCell, SectionCard, SummaryCard, SummaryStrip} from '@/components/admin/admin-ui';
import {MessageDrawer, type MessageDetail} from '@/components/admin/message-drawer';
import {StatusBadge, type StatusTone} from '@/components/admin/status-badge';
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

export type MessagesIndexProps = {
    admin: AdminIdentity;
    messages: Paginator;
    filters: {status: string; q: string};
    counts: {total: number; new: number; read: number; replied: number; archived: number};
    detail?: MessageDetail | null;
};

const statusLabels: Record<string, string> = {
    new: 'New',
    read: 'Read',
    replied: 'Replied',
    archived: 'Archived',
};

const statusTones: Record<string, StatusTone> = {
    new: 'amber',
    read: 'slate',
    replied: 'green',
    archived: 'blue',
};

const dateTime = new Intl.DateTimeFormat('en', {dateStyle: 'medium', timeStyle: 'short'});

export default function MessagesIndex({admin, messages, filters, counts, detail = null}: MessagesIndexProps) {
    const {url: currentUrl} = usePage();
    const [query, setQuery] = useState(filters.q);
    const queryString = currentUrl.split('?')[1] ?? '';
    const currentParams = new URLSearchParams(queryString);
    const requestedReturn = currentParams.get('return_to') ?? '';
    const fallbackParams = new URLSearchParams();
    if (filters.status !== '') {
        fallbackParams.set('status', filters.status);
    }
    if (filters.q !== '') {
        fallbackParams.set('q', filters.q);
    }
    const fallbackInbox = `/admin/messages${fallbackParams.size > 0 ? `?${fallbackParams.toString()}` : ''}`;
    const closeHref = requestedReturn.startsWith('/admin/messages') && !requestedReturn.startsWith('//') ? requestedReturn : fallbackInbox;
    const detailHref = (id: number) => {
        const params = new URLSearchParams(queryString);
        params.delete('return_to');
        params.set('return_to', currentUrl);

        return `/admin/messages/${id}?${params.toString()}`;
    };

    const applyStatus = (value: string) => {
        router.get('/admin/messages', {status: value === 'all' ? '' : value, q: query.trim()}, {preserveState: true, preserveScroll: true, replace: true});
    };

    const search = (event: FormEvent) => {
        event.preventDefault();
        router.get('/admin/messages', {status: filters.status, q: query.trim()}, {preserveState: true, preserveScroll: true, replace: true});
    };

    const hasFilters = filters.status !== '' || filters.q !== '';

    return <AdminLayout admin={admin} title={detail ? 'Message' : 'Messages'}>
        <AdminPageHeader title="Messages" description={counts.new > 0 ? `${counts.new} unread ${counts.new === 1 ? 'message' : 'messages'}. Replies are sent from your own mail client.` : 'No unread messages. Replies are sent from your own mail client.'}/>

        <SectionCard
            className="mt-4"
            headingId="messages-table-heading"
            title="Inbox"
            description={`${messages.total} ${messages.total === 1 ? 'message' : 'messages'} matching the current view`}
            actions={messages.total > 0 && <span className="text-[11px] text-[var(--admin-text-muted)]">Showing {messages.from ?? 0}–{messages.to ?? 0}</span>}
        >
            <div className="p-3 sm:p-4">
                <SummaryStrip>
                    <SummaryCard label="Needs attention" value={counts.new.toLocaleString()} note="New and unread" icon={Mail} tone={counts.new > 0 ? 'amber' : 'neutral'}/>
                    <SummaryCard label="Replied" value={counts.replied.toLocaleString()} note="Answered from your mail client" icon={CheckCheck} tone="green"/>
                    <SummaryCard label="Archived" value={counts.archived.toLocaleString()} note="Kept out of the active inbox" icon={Archive} tone="neutral"/>
                    <SummaryCard label="All messages" value={counts.total.toLocaleString()} note="Across every status" icon={Message01} tone="blue"/>
                </SummaryStrip>
            </div>

            <div className="flex flex-wrap items-center gap-2 border-y border-[var(--admin-border)] bg-[var(--admin-panel-muted)] px-3 py-2.5 sm:px-4">
                <form onSubmit={search} className="flex min-w-0 flex-1 basis-64 items-center gap-2 sm:max-w-md">
                    <label htmlFor="message-search" className="sr-only">Search messages</label>
                    <span className="relative min-w-0 flex-1">
                        <Search aria-hidden="true" size={15} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--admin-text-muted)]"/>
                        <Input id="message-search" type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search name, email, or subject" className="h-9 min-h-0 py-1.5 pl-8 text-[13px]"/>
                    </span>
                    <AdminButton type="submit" variant="outline">Search</AdminButton>
                </form>
                <SelectField ariaLabel="Message status" value={filters.status || 'all'} onValueChange={applyStatus} triggerClassName="h-9 min-h-0 py-1.5 text-[13px]" className="w-[9.5rem] shrink-0" options={[{value: 'all', label: 'All messages'}, {value: 'new', label: 'New'}, {value: 'read', label: 'Read'}, {value: 'replied', label: 'Replied'}, {value: 'archived', label: 'Archived'}]}/>
            </div>

            {messages.data.length === 0
                ? <AdminEmptyState
                    icon={Message01}
                    title={hasFilters ? 'No messages match these filters.' : 'No messages yet.'}
                    description={hasFilters ? 'Clear the filters to see the full inbox.' : 'Messages sent through the contact form will appear here.'}
                    action={hasFilters ? <Link href="/admin/messages" className="text-xs font-medium text-[var(--admin-accent)] hover:underline">Clear filters</Link> : undefined}
                />
                : <div className="admin-table-scroll">
                    <table className="admin-table min-w-[52rem] text-left">
                        <thead>
                            <tr>
                                <th>Submitter</th>
                                <th>Subject</th>
                                <th>Status</th>
                                <th>Received</th>
                                <th className="text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody>{messages.data.map(message => <tr key={message.id}>
                            <th scope="row" className="max-w-64">
                                <IdentityCell name={message.name} meta={message.email} href={detailHref(message.id)} preserveScroll icon={UserRound} tone={message.status === 'new' ? 'amber' : 'neutral'}/>
                            </th>
                            <td className="max-w-96">
                                <Link href={detailHref(message.id)} preserveScroll className="block truncate font-medium text-[var(--admin-text)] transition hover:text-[var(--admin-accent)]">{message.subject}</Link>
                            </td>
                            <td><StatusBadge tone={statusTones[message.status] ?? 'slate'} dot>{statusLabels[message.status] ?? message.status}</StatusBadge></td>
                            <td className="whitespace-nowrap text-xs text-[var(--admin-text-muted)]">{message.created_at ? dateTime.format(new Date(message.created_at)) : '—'}</td>
                            <td className="text-right">
                                <Link href={detailHref(message.id)} preserveScroll aria-label={`Open message from ${message.name}`} className="inline-flex h-8 items-center rounded-lg px-2 text-xs font-medium text-[var(--admin-accent)] transition hover:bg-[var(--admin-accent-soft)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--admin-focus)]">Open</Link>
                            </td>
                        </tr>)}</tbody>
                    </table>
                </div>}

            <AdminPagination label="Message pagination" links={messages.links} summary={messages.total === 0 ? 'No messages' : `Showing ${messages.from ?? 0}–${messages.to ?? 0} of ${messages.total}`}/>
        </SectionCard>

        {detail && <MessageDrawer message={detail} closeHref={closeHref}/>}
    </AdminLayout>;
}
