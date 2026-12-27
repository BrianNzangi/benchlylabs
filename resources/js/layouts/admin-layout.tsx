import {Head, Link, usePage} from '@inertiajs/react';
import {ExternalLink, Menu, X} from '@/components/icons';
import {useEffect, useRef, useState, type PropsWithChildren} from 'react';
import {AdminAccountMenu} from '@/components/admin/admin-account-menu';
import {AdminNavigation, adminNavigation} from '@/components/admin/admin-navigation';
import {ThemeToggle} from '@/components/theme-toggle';
import type {AdminIdentity} from '@/types';

function AdminSidebar({admin, onNavigate}: {admin: AdminIdentity; onNavigate?: () => void}) {
    return <div className="flex h-full flex-col">
        <div className="flex h-14 shrink-0 items-center px-4">
            <Link href="/admin" onClick={onNavigate} className="rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--admin-focus)]">
                <img src="/brand/benchly-labs-logo.png" alt="Benchly Labs Admin" className="h-6 w-auto dark:hidden"/>
                <img src="/brand/benchly-labs-logo-light.png" alt="Benchly Labs Admin" className="hidden h-6 w-auto dark:block"/>
            </Link>
        </div>
        <div className="flex-1 overflow-y-auto px-2.5 py-2">
            <AdminNavigation onNavigate={onNavigate}/>
        </div>
        <div className="shrink-0 border-t border-[var(--admin-border)] p-2.5">
            <Link href="/" className="flex min-h-8 items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-[12px] font-medium text-[var(--admin-text-muted)] transition hover:bg-[var(--admin-panel-hover)] hover:text-[var(--admin-text)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--admin-focus)]">
                <ExternalLink aria-hidden="true" size={15}/>
                View public site
            </Link>
            <div className="mt-1"><AdminAccountMenu admin={admin}/></div>
        </div>
    </div>;
}

function AdminBreadcrumbs({title}: {title: string}) {
    const {url} = usePage();
    const currentPath = url.split(/[?#]/, 1)[0];
    const activeItem = adminNavigation
        .filter(item => currentPath === item.href || currentPath.startsWith(`${item.href}/`))
        .sort((left, right) => right.href.length - left.href.length)[0];
    const crumbs: {label: string; href?: string}[] = [];

    if (activeItem) {
        if (currentPath === activeItem.href) {
            crumbs.push({label: activeItem.label});
        } else {
            crumbs.push({label: activeItem.label, href: activeItem.href}, {label: title});
        }
    } else {
        crumbs.push({label: title});
    }

    return <nav aria-label="Breadcrumb" className="min-w-0">
        <ol className="flex min-w-0 items-center gap-1.5 text-xs">
            <li className="shrink-0"><Link href="/admin" className="font-medium text-[var(--admin-text-muted)] transition hover:text-[var(--admin-text)]">Admin</Link></li>
            {crumbs.map((crumb, index) => <li key={`${crumb.label}-${index}`} className="flex min-w-0 items-center gap-1.5">
                <span aria-hidden="true" className="text-[var(--admin-text-faint)]">/</span>
                {crumb.href
                    ? <Link href={crumb.href} className="max-w-44 truncate font-medium text-[var(--admin-text-muted)] transition hover:text-[var(--admin-text)]">{crumb.label}</Link>
                    : <span aria-current="page" className="max-w-48 truncate font-medium text-[var(--admin-text)] sm:max-w-none">{crumb.label}</span>}
            </li>)}
        </ol>
    </nav>;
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

    return <div className="admin-shell min-h-screen bg-[var(--admin-bg)] text-[var(--admin-text)] lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
        <Head title={`${title} · Benchly Admin`}>
            <meta name="robots" content="noindex, nofollow, noarchive"/>
        </Head>
        <aside className="hidden border-r border-[var(--admin-border)] bg-[var(--admin-panel)] lg:block">
            <div className="sticky top-0 h-screen"><AdminSidebar admin={admin}/></div>
        </aside>
        <div className="min-w-0">
            <header className="sticky top-0 z-20 flex h-14 items-center gap-2 border-b border-[var(--admin-border)] bg-[var(--admin-panel)] px-3 sm:px-5 lg:px-6">
                <button ref={menuButton} type="button" onClick={() => setNavigationOpen(true)} className="grid size-9 shrink-0 place-items-center rounded-lg text-[var(--admin-text-secondary)] transition hover:bg-[var(--admin-panel-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--admin-focus)] lg:hidden" aria-label="Open administration navigation" aria-expanded={navigationOpen} aria-controls="admin-mobile-navigation"><Menu aria-hidden="true" size={19}/></button>
                <AdminBreadcrumbs title={title}/>
                <div className="ml-auto flex shrink-0 items-center gap-1">
                    <ThemeToggle className="size-9 text-[var(--admin-text-muted)] hover:bg-[var(--admin-panel-hover)] hover:text-[var(--admin-text)]"/>
                </div>
            </header>
            <main className="min-w-0 px-3 py-4 sm:px-5 lg:px-6 lg:py-5">{children}</main>
        </div>
        {navigationOpen && <div className="fixed inset-0 z-40 lg:hidden">
            <button type="button" className="absolute inset-0 bg-black/50" onClick={() => setNavigationOpen(false)} aria-label="Close administration navigation"/>
            <aside id="admin-mobile-navigation" role="dialog" aria-modal="true" aria-label="Administration navigation" className="relative h-full w-[min(18rem,calc(100vw-3rem))] border-r border-[var(--admin-border)] bg-[var(--admin-panel)] shadow-[var(--admin-shadow-pop)]">
                <button ref={closeButton} type="button" onClick={() => {setNavigationOpen(false); menuButton.current?.focus();}} className="absolute right-2.5 top-2.5 z-10 grid size-9 place-items-center rounded-lg text-[var(--admin-text-secondary)] transition hover:bg-[var(--admin-panel-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--admin-focus)]" aria-label="Close administration navigation"><X aria-hidden="true" size={19}/></button>
                <AdminSidebar admin={admin} onNavigate={() => setNavigationOpen(false)}/>
            </aside>
        </div>}
    </div>;
}
