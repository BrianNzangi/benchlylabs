import {Head, Link} from '@inertiajs/react';
import {ExternalLink, Menu, X} from '@/components/icons';
import {useEffect, useRef, useState, type PropsWithChildren} from 'react';
import {AdminAccountMenu} from '@/components/admin/admin-account-menu';
import {AdminNavigation} from '@/components/admin/admin-navigation';
import {ThemeToggle} from '@/components/theme-toggle';
import type {AdminIdentity} from '@/types';

function AdminSidebar({admin, onNavigate}: {admin: AdminIdentity; onNavigate?: () => void}) {
    return <div className="flex h-full flex-col">
        <div className="flex h-16 items-center border-b px-5">
            <Link href="/admin" onClick={onNavigate} className="rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-secondary">
                <img src="/brand/benchly-labs-logo.png" alt="Benchly Labs Admin" className="h-7 w-auto dark:hidden"/>
                <img src="/brand/benchly-labs-logo-light.png" alt="Benchly Labs Admin" className="hidden h-7 w-auto dark:block"/>
            </Link>
        </div>
        <div className="flex-1 overflow-y-auto px-4 py-5">
            <AdminNavigation onNavigate={onNavigate}/>
        </div>
        <div className="border-t p-4">
            <Link href="/" className="flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 hover:text-brand-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary">
                <ExternalLink aria-hidden="true" size={18}/>
                View public site
            </Link>
            <div className="mt-2 lg:hidden"><AdminAccountMenu admin={admin}/></div>
        </div>
    </div>;
}

export function AdminLayout({admin, title, children}: PropsWithChildren<{admin: AdminIdentity; title: string}>) {
    const [navigationOpen, setNavigationOpen] = useState(false);
    const menuButton = useRef<HTMLButtonElement>(null);
    const closeButton = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        if (!navigationOpen) {
            return;
        }

        closeButton.current?.focus();
        const closeOnEscape = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setNavigationOpen(false);
                menuButton.current?.focus();
            }
        };
        document.addEventListener('keydown', closeOnEscape);

        return () => document.removeEventListener('keydown', closeOnEscape);
    }, [navigationOpen]);

    return <div className="min-h-screen bg-(--background) lg:grid lg:grid-cols-[17rem_minmax(0,1fr)]">
        <Head title={`${title} · Benchly Admin`}>
            <meta name="robots" content="noindex, nofollow, noarchive"/>
        </Head>
        <aside className="hidden border-r bg-white lg:block"><div className="sticky top-0 h-screen"><AdminSidebar admin={admin}/></div></aside>
        <div className="min-w-0">
            <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b bg-[var(--surface)]/95 px-4 backdrop-blur sm:px-6 lg:px-8">
                <button ref={menuButton} type="button" onClick={() => setNavigationOpen(true)} className="grid size-11 place-items-center rounded-lg text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary lg:hidden" aria-label="Open administration navigation" aria-expanded={navigationOpen} aria-controls="admin-mobile-navigation"><Menu aria-hidden="true" size={21}/></button>
                <p className="min-w-0 truncate text-sm font-semibold text-slate-700">{title}</p>
                <div className="ml-auto flex items-center gap-2"><ThemeToggle/><div className="hidden w-64 lg:block"><AdminAccountMenu admin={admin}/></div></div>
            </header>
            <main className="min-w-0 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
        </div>
        {navigationOpen && <div className="fixed inset-0 z-40 lg:hidden">
            <button type="button" className="absolute inset-0 bg-black/40" onClick={() => setNavigationOpen(false)} aria-label="Close administration navigation"/>
            <aside id="admin-mobile-navigation" role="dialog" aria-modal="true" aria-label="Administration navigation" className="relative h-full w-[min(20rem,calc(100vw-3rem))] bg-white shadow-xl">
                <button ref={closeButton} type="button" onClick={() => {setNavigationOpen(false); menuButton.current?.focus();}} className="absolute right-3 top-2.5 z-10 grid size-11 place-items-center rounded-lg text-slate-600 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary" aria-label="Close administration navigation"><X aria-hidden="true" size={21}/></button>
                <AdminSidebar admin={admin} onNavigate={() => setNavigationOpen(false)}/>
            </aside>
        </div>}
    </div>;
}
