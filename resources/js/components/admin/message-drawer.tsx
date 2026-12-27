import {router, usePage} from '@inertiajs/react';
import {Archive, CheckCheck, Mail, Message01, Trash2, X} from '@/components/icons';
import {useEffect, useRef} from 'react';
import {AdminButton, AdminNotice} from '@/components/admin/admin-ui';
import {StatusBadge, type StatusTone} from '@/components/admin/status-badge';

export type MessageDetail = {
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

const statusTones: Record<string, StatusTone> = {
    new: 'amber',
    read: 'slate',
    replied: 'green',
    archived: 'blue',
};

const dateTime = new Intl.DateTimeFormat('en', {dateStyle: 'medium', timeStyle: 'short'});
const formatDate = (value: string | null) => value ? dateTime.format(new Date(value)) : '—';

export function MessageDrawer({message, closeHref}: {message: MessageDetail; closeHref: string}) {
    const {status: flashStatus} = usePage<{status?: string}>().props;
    const closeButton = useRef<HTMLButtonElement>(null);
    const label = statusLabels[message.status] ?? message.status;
    const mailto = `mailto:${message.email}?subject=${encodeURIComponent(`Re: ${message.subject}`)}`;

    const close = () => {
        router.visit(closeHref, {preserveScroll: true});
    };

    const act = (action: 'read' | 'unread' | 'replied' | 'archive') => {
        router.post(`/admin/messages/${message.id}/${action}`, {}, {preserveScroll: true});
    };

    const remove = () => {
        if (confirm(`Delete the message from ${message.name}? This cannot be undone.`)) {
            router.delete(`/admin/messages/${message.id}`);
        }
    };

    useEffect(() => {
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        closeButton.current?.focus();

        const closeOnEscape = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                event.preventDefault();
                router.visit(closeHref, {preserveScroll: true});
            }
        };
        document.addEventListener('keydown', closeOnEscape);

        return () => {
            document.body.style.overflow = previousOverflow;
            document.removeEventListener('keydown', closeOnEscape);
        };
    }, [closeHref]);

    return <div className="fixed inset-0 z-50">
        <button type="button" aria-label="Close message" onClick={close} className="admin-drawer-backdrop absolute inset-0 bg-black/45 backdrop-blur-[1px]"/>

        <aside
            role="dialog"
            aria-modal="true"
            aria-labelledby="message-drawer-title"
            className="admin-drawer absolute inset-y-2 right-2 flex w-[min(34rem,calc(100vw-1rem))] flex-col overflow-hidden rounded-xl border border-[var(--admin-border)] bg-[var(--admin-panel)] text-[var(--admin-text)] shadow-[var(--admin-shadow-pop)] sm:inset-y-3 sm:right-3 sm:w-[min(34rem,calc(100vw-1.5rem))]"
        >
            <header className="flex shrink-0 items-start gap-3 border-b border-[var(--admin-border)] px-4 py-4 sm:px-5">
                <span data-tone={statusTones[message.status] ?? 'neutral'} className="admin-icon-tile mt-0.5"><Message01 aria-hidden="true" size={15}/></span>
                <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                        <h2 id="message-drawer-title" className="min-w-0 break-words text-[15px] font-semibold tracking-[-0.01em] text-[var(--admin-text)]">{message.subject}</h2>
                        <StatusBadge tone={statusTones[message.status] ?? 'slate'} dot>{label}</StatusBadge>
                    </div>
                    <p className="mt-1 break-words text-xs text-[var(--admin-text-muted)]">From <span className="font-medium text-[var(--admin-text-secondary)]">{message.name}</span> · <a href={`mailto:${message.email}`} className="font-medium text-[var(--admin-accent)] hover:underline">{message.email}</a></p>
                </div>
                <button ref={closeButton} type="button" onClick={close} aria-label="Close message" className="grid size-8 shrink-0 place-items-center rounded-lg text-[var(--admin-text-muted)] transition hover:bg-[var(--admin-panel-hover)] hover:text-[var(--admin-text)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--admin-focus)]">
                    <X aria-hidden="true" size={18}/>
                </button>
            </header>

            <div className="flex shrink-0 flex-wrap items-center gap-2 border-b border-[var(--admin-border)] bg-[var(--admin-panel-muted)] px-4 py-2.5 sm:px-5">
                <AdminButton asChild size="sm"><a href={mailto}><Mail aria-hidden="true" size={14}/>Reply</a></AdminButton>
                {message.status === 'new'
                    ? <AdminButton size="sm" variant="outline" onClick={() => act('read')}>Mark read</AdminButton>
                    : <AdminButton size="sm" variant="outline" onClick={() => act('unread')}>Mark unread</AdminButton>}
                <AdminButton size="sm" variant="outline" onClick={() => act('replied')} disabled={message.status === 'replied'}><CheckCheck aria-hidden="true" size={14}/>Mark replied</AdminButton>
                <AdminButton size="sm" variant="outline" onClick={() => act('archive')} disabled={message.status === 'archived'}><Archive aria-hidden="true" size={14}/>Archive</AdminButton>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-5">
                <AdminNotice status={flashStatus} className="mb-4"/>

                <div className="rounded-lg border border-[var(--admin-border)] bg-[var(--admin-panel-muted)] p-4">
                    <p className="whitespace-pre-line break-words text-sm leading-7 text-[var(--admin-text-secondary)]">{message.message}</p>
                </div>

                <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3">
                    <MessageMeta label="Received" value={formatDate(message.created_at)}/>
                    <MessageMeta label="Read" value={formatDate(message.read_at)}/>
                    <MessageMeta label="Replied" value={formatDate(message.replied_at)}/>
                </dl>

                <div className="mt-5 rounded-lg border border-[var(--admin-border)] p-3.5">
                    <p className="text-[11px] leading-5 text-[var(--admin-text-muted)]">Reply opens your own mail client with the submitter address and a prefilled subject. Replying from the admin panel is not automated in this version. This message contains no visitor IP address or user agent.</p>
                    <AdminButton type="button" variant="ghost" size="sm" onClick={remove} className="mt-2 text-[var(--admin-chart-danger)]"><Trash2 aria-hidden="true" size={14}/>Delete message</AdminButton>
                </div>
            </div>
        </aside>
    </div>;
}

function MessageMeta({label, value}: {label: string; value: string}) {
    return <div className="min-w-0">
        <dt className="text-[11px] font-medium text-[var(--admin-text-muted)]">{label}</dt>
        <dd className="mt-0.5 truncate text-xs text-[var(--admin-text-secondary)]" title={value}>{value}</dd>
    </div>;
}
