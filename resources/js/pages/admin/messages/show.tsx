import {Link, router} from '@inertiajs/react';
import {ArrowLeft, Archive, CheckCheck, Mail, Trash2} from '@/components/icons';
import {Button} from '@/components/ui/button';
import {AdminLayout} from '@/layouts/admin-layout';
import type {AdminIdentity} from '@/types';

type Message = {
    id: number;
    name: string;
    email: string;
    subject: string;
    message: string;
    status: string;
    read_at: string | null;
    replied_at: string | null;
    created_at: string | null;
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
const formatDate = (value: string | null) => value ? dateTime.format(new Date(value)) : null;

export default function MessageShow({admin, message}: {admin: AdminIdentity; message: Message}) {
    const status = statusLabels[message.status] ?? message.status;
    const mailto = `mailto:${message.email}?subject=${encodeURIComponent(`Re: ${message.subject}`)}`;

    const act = (action: 'read' | 'unread' | 'replied' | 'archive') => {
        router.post(`/admin/messages/${message.id}/${action}`, {}, {preserveScroll: true});
    };

    const remove = () => {
        if (confirm(`Delete the message from ${message.name}? This cannot be undone.`)) {
            router.delete(`/admin/messages/${message.id}`);
        }
    };

    return <AdminLayout admin={admin} title="Message">
        <Link href="/admin/messages" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-brand-strong"><ArrowLeft aria-hidden="true" size={16}/>All messages</Link>

        <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-2xl font-bold text-brand-heading">{message.subject}</h1>
                    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusStyles[message.status] ?? 'bg-slate-100 text-slate-600'}`}>{status}</span>
                </div>
                <p className="mt-1 text-sm text-slate-600">From <span className="font-semibold text-slate-800">{message.name}</span> · <a href={`mailto:${message.email}`} className="text-[var(--link)] hover:underline">{message.email}</a></p>
                <p className="mt-1 text-xs text-slate-500">Received {formatDate(message.created_at) ?? '—'}{message.read_at ? ` · Read ${formatDate(message.read_at)}` : ''}{message.replied_at ? ` · Replied ${formatDate(message.replied_at)}` : ''}</p>
            </div>
            <div className="flex flex-wrap gap-2">
                <Button asChild><a href={mailto}><Mail aria-hidden="true" size={16}/>Reply</a></Button>
                {message.status === 'new'
                    ? <Button variant="outline" onClick={() => act('read')}>Mark read</Button>
                    : <Button variant="outline" onClick={() => act('unread')}>Mark unread</Button>}
                <Button variant="outline" onClick={() => act('replied')} disabled={message.status === 'replied'}><CheckCheck aria-hidden="true" size={16}/>Mark replied</Button>
                <Button variant="outline" onClick={() => act('archive')} disabled={message.status === 'archived'}><Archive aria-hidden="true" size={16}/>Archive</Button>
                <Button variant="outline" onClick={remove}><Trash2 aria-hidden="true" size={16}/>Delete</Button>
            </div>
        </div>

        <section aria-labelledby="message-body-heading" className="mt-6 rounded-xl border bg-white p-5 sm:p-6">
            <h2 id="message-body-heading" className="text-sm font-semibold uppercase tracking-wide text-slate-500">Message</h2>
            <p className="mt-3 whitespace-pre-line break-words text-sm leading-7 text-slate-700">{message.message}</p>
        </section>

        <p className="mt-4 text-xs leading-5 text-slate-500">Reply opens your own mail client with the submitter address and a prefilled subject. Replying from the admin panel is not automated in this version. This message contains no visitor IP address or user agent.</p>
    </AdminLayout>;
}
