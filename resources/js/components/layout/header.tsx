import {Link, usePage} from '@inertiajs/react';
import {Menu, Search, X} from '@/components/icons';
import {useCallback, useEffect, useRef, useState} from 'react';
import {SiteContainer} from '@/components/layout/site-container';
import {MegaMenu} from '@/components/navigation/mega-menu';
import {MobileNavigation} from '@/components/navigation/mobile-navigation';
import {ToolSearchDialog} from '@/components/navigation/tool-search-dialog';
import {ThemeToggle} from '@/components/theme-toggle';
import type {NavCategory} from '@/types';

type SharedProps = {nav: NavCategory[]};

export function Header() {
    const {url, props} = usePage<SharedProps>();
    const [open, setOpen] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false);
    const menuButton = useRef<HTMLButtonElement>(null);
    const categories = props.nav ?? [];
    const tools = categories.flatMap(category => category.groups).flatMap(group => group.tools);
    const currentPath = url.split(/[?#]/, 1)[0];
    const closeSearch = useCallback(() => setSearchOpen(false), []);
    useEffect(() => { if (!open) return; const close = (event: KeyboardEvent) => { if (event.key === 'Escape') { setOpen(false); menuButton.current?.focus(); } }; document.addEventListener('keydown', close); return () => document.removeEventListener('keydown', close); }, [open]);
    return <>
        <header className="sticky top-0 z-30 border-b bg-[var(--surface)]/95 backdrop-blur">
            <SiteContainer className="grid h-16 grid-cols-[auto_1fr_auto] items-center gap-4 lg:grid-cols-[1fr_auto_1fr] lg:gap-4 xl:gap-6">
                <Link href="/" aria-current={currentPath === '/' ? 'page' : undefined} className="shrink-0 justify-self-start" onClick={() => setOpen(false)}>
                    <img src="/brand/benchly-labs-logo.png" alt="Benchly Labs" className="h-7 w-auto dark:hidden sm:h-8"/>
                    <img src="/brand/benchly-labs-logo-light.png" alt="Benchly Labs" className="hidden h-7 w-auto dark:block sm:h-8"/>
                </Link>
                <MegaMenu categories={categories} currentPath={currentPath}/>
                <div className="flex items-center gap-1 justify-self-end">
                    <ThemeToggle/>
                    <Link href="/blog" aria-current={currentPath.startsWith('/blog') ? 'page' : undefined} className="hidden rounded-md px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:text-brand-secondary xl:inline-flex">Blog</Link>
                    <button type="button" onClick={() => { setOpen(false); setSearchOpen(true); }} className="grid size-10 place-items-center rounded-md text-slate-600 transition-colors hover:text-brand-secondary" aria-label="Search PDF tools"><Search aria-hidden="true" size={19}/></button>
                    <button ref={menuButton} type="button" onClick={() => setOpen(value => !value)} className="grid size-11 place-items-center rounded-md text-slate-600 transition-colors hover:text-brand-secondary lg:hidden" aria-expanded={open} aria-controls="mobile-navigation" aria-label={open ? 'Close navigation' : 'Open navigation'}>{open ? <X aria-hidden="true"/> : <Menu aria-hidden="true"/>}</button>
                </div>
            </SiteContainer>
            {open && <MobileNavigation categories={categories} currentPath={currentPath} onNavigate={() => setOpen(false)}/>}
        </header>
        <ToolSearchDialog tools={tools} open={searchOpen} onClose={closeSearch}/>
    </>;
}
