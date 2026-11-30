import {Form} from '@inertiajs/react';
import {ChevronDown, LogOut} from '@/components/icons';
import type {AdminIdentity} from '@/types';

export function AdminAccountMenu({admin}: {admin: AdminIdentity}) {
    return <details className="relative">
        <summary className="flex min-h-11 cursor-pointer list-none items-center gap-3 rounded-lg px-3 py-2 text-left hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-secondary/15 text-sm font-bold text-brand-ink">{admin.name.slice(0, 1).toUpperCase()}</span>
            <span className="min-w-0">
                <span className="block truncate text-sm font-semibold text-brand-strong">{admin.name}</span>
                <span className="block truncate text-xs text-slate-500">{admin.email}</span>
            </span>
            <ChevronDown aria-hidden="true" className="ml-auto shrink-0 text-slate-400" size={16}/>
        </summary>
        <div className="absolute right-0 z-20 mt-2 w-64 rounded-xl border bg-white p-2 shadow-lg">
            <div className="border-b px-3 py-2">
                <p className="truncate text-sm font-semibold text-brand-strong">{admin.name}</p>
                <p className="truncate text-xs text-slate-500">{admin.email}</p>
            </div>
            <Form action="/admin/logout" method="post" className="mt-2">
                <button type="submit" className="flex min-h-11 w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary">
                    <LogOut aria-hidden="true" size={18}/>
                    Log out
                </button>
            </Form>
        </div>
    </details>;
}
