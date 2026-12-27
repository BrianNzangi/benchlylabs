import {Form} from '@inertiajs/react';
import {ChevronDown, LogOut} from '@/components/icons';
import type {AdminIdentity} from '@/types';

export function AdminAccountMenu({admin}: {admin: AdminIdentity}) {
    return <details className="group relative">
        <summary className="flex min-h-11 w-full cursor-pointer list-none items-center gap-2.5 rounded-lg px-2 py-1.5 text-left transition hover:bg-[var(--admin-panel-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--admin-focus)]">
            <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[var(--admin-accent-soft)] text-[11px] font-bold text-[var(--admin-accent)]">{admin.name.slice(0, 1).toUpperCase()}</span>
            <span className="min-w-0 flex-1">
                <span className="block truncate text-[12px] font-semibold text-[var(--admin-text)]">{admin.name}</span>
                <span className="block truncate text-[11px] text-[var(--admin-text-muted)]">{admin.email}</span>
            </span>
            <ChevronDown aria-hidden="true" className="shrink-0 text-[var(--admin-text-muted)] transition group-open:rotate-180" size={14}/>
        </summary>
        <div className="absolute inset-x-0 bottom-full z-30 mb-2 rounded-xl border border-[var(--admin-border)] bg-[var(--admin-panel)] p-1.5 shadow-[var(--admin-shadow-pop)]">
            <div className="border-b border-[var(--admin-border)] px-2.5 py-2">
                <p className="truncate text-[12px] font-semibold text-[var(--admin-text)]">{admin.name}</p>
                <p className="truncate text-[11px] text-[var(--admin-text-muted)]">{admin.email}</p>
            </div>
            <Form action="/admin/logout" method="post" className="mt-1">
                <button type="submit" className="flex min-h-9 w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-[13px] font-medium text-[var(--admin-text-secondary)] transition hover:bg-[var(--admin-panel-hover)] hover:text-[var(--admin-text)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--admin-focus)]">
                    <LogOut aria-hidden="true" size={16}/>
                    Log out
                </button>
            </Form>
        </div>
    </details>;
}
