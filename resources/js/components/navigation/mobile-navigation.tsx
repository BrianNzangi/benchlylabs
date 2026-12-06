import {Link} from '@inertiajs/react';
import {ChevronDown} from '@/components/icons';
import {useState} from 'react';
import {SiteContainer} from '@/components/layout/site-container';
import {cn} from '@/lib/utils';
import type {NavCategory} from '@/types';

export function MobileNavigation({categories, currentPath, onNavigate}: {categories: NavCategory[]; currentPath: string; onNavigate: () => void}) {
    const [expanded, setExpanded] = useState<string | null>(null);
    const primaryCategory = categories[0];

    return <nav id="mobile-navigation" className="max-h-[calc(100vh-4rem)] overflow-y-auto border-t bg-white py-3 lg:hidden" aria-label="Mobile navigation">
        <SiteContainer>
            {primaryCategory && <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-3 sm:mx-0 sm:flex-wrap sm:px-0">
                <Link href={primaryCategory.route} onClick={onNavigate} aria-current={currentPath === primaryCategory.route ? 'page' : undefined} className="inline-flex h-9 shrink-0 items-center rounded-full border bg-white px-3 text-sm font-semibold text-slate-700 transition-colors hover:border-brand-secondary hover:text-brand-secondary">{primaryCategory.name}</Link>
                {primaryCategory.groups.map(group => <Link key={group.id} href={`${primaryCategory.route}#group-${group.id}`} onClick={event => { onNavigate(); if (currentPath !== primaryCategory.route) return; event.preventDefault(); document.getElementById(`group-${group.id}`)?.scrollIntoView({behavior: 'smooth', block: 'start'}); window.history.replaceState({}, '', `${primaryCategory.route}#group-${group.id}`); }} className="inline-flex h-9 shrink-0 items-center rounded-full border bg-white px-3 text-sm font-semibold text-slate-700 transition-colors hover:border-brand-secondary hover:text-brand-secondary">{group.name}</Link>)}
            </div>}

            {categories.map(category => {
                const isOpen = expanded === category.id;
                const panelId = `mobile-panel-${category.id}`;

                return <div key={category.id} className="border-b last:border-b-0">
                    <button type="button" aria-expanded={isOpen} aria-controls={panelId} onClick={() => setExpanded(isOpen ? null : category.id)} className="flex min-h-11 w-full items-center justify-between rounded px-3 py-2.5 text-left font-semibold text-slate-700 transition-colors hover:text-brand-secondary">
                        {category.name}
                        <ChevronDown aria-hidden="true" size={18} className={cn('transition-transform', isOpen && 'rotate-180')}/>
                    </button>
                    <div id={panelId} hidden={!isOpen} className="pb-2">
                        {category.groups.map(group => <div key={group.id} className="pt-1">
                            {group.name && <p className="px-3 pt-2 text-xs font-bold uppercase tracking-wide text-slate-400">{group.name}</p>}
                            <ul>{group.tools.map(tool => <li key={tool.id}>
                                <Link href={tool.route} onClick={onNavigate} aria-current={currentPath === tool.route ? 'page' : undefined} className="flex min-h-11 items-center rounded px-3 py-2 text-sm text-slate-700 transition-colors hover:text-brand-secondary">{tool.name}</Link>
                            </li>)}</ul>
                        </div>)}
                    </div>
                </div>;
            })}

            <Link href="/pages/choose-the-right-pdf-tool" onClick={onNavigate} aria-current={currentPath === '/pages/choose-the-right-pdf-tool' ? 'page' : undefined} className="flex min-h-11 items-center rounded px-3 py-2.5 font-semibold text-slate-700 transition-colors hover:text-brand-secondary">PDF tool guide</Link>
            <Link href="/blog" onClick={onNavigate} aria-current={currentPath.startsWith('/blog') ? 'page' : undefined} className="flex min-h-11 items-center rounded px-3 py-2.5 font-semibold text-slate-700 transition-colors hover:text-brand-secondary">Blog</Link>
        </SiteContainer>
    </nav>;
}
