import {Link} from '@inertiajs/react';
import {ChevronDown, Star} from '@/components/icons';
import {MegaMenuPanel} from '@/components/navigation/mega-menu-panel';
import {cn} from '@/lib/utils';
import type {NavCategory, NavTool} from '@/types';
import {type KeyboardEvent, useEffect, useRef, useState} from 'react';
import {createPortal} from 'react-dom';

const CLOSE_DELAY_MS = 200;
const NAV_TOOL_IDS = ['create-pdf', 'compress-pdf', 'merge-pdf'];

export function MegaMenu({categories, currentPath}: {categories: NavCategory[]; currentPath: string}) {
    const [openId, setOpenId] = useState<string | null>(null);
    const triggers = useRef<Record<string, HTMLButtonElement | null>>({});
    const panels = useRef<Record<string, HTMLDivElement | null>>({});
    const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

    const cancelClose = () => {
        if (closeTimer.current) {
            clearTimeout(closeTimer.current);
            closeTimer.current = null;
        }
    };

    const open = (id: string) => {
        cancelClose();
        setOpenId(id);
    };

    const close = (id: string) => {
        cancelClose();
        setOpenId(current => current === id ? null : current);
    };

    const scheduleClose = () => {
        cancelClose();
        closeTimer.current = setTimeout(() => setOpenId(null), CLOSE_DELAY_MS);
    };

    const focusFirstControl = (id: string) => window.requestAnimationFrame(() => panels.current[id]?.querySelector<HTMLElement>('input, button, a')?.focus());

    const closeAndRestoreFocus = (id: string) => {
        close(id);
        triggers.current[id]?.focus();
    };

    const onTriggerKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
        const category = categories[index];

        if (event.key === 'Escape') {
            closeAndRestoreFocus(category.id);

            return;
        }

        if (event.key === 'ArrowDown') {
            event.preventDefault();
            open(category.id);
            focusFirstControl(category.id);

            return;
        }

        if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
            event.preventDefault();
            const offset = event.key === 'ArrowRight' ? 1 : -1;
            const next = categories[(index + offset + categories.length) % categories.length];
            open(next.id);
            triggers.current[next.id]?.focus();
        }
    };

    useEffect(() => {
        setOpenId(null);
    }, [currentPath]);

    useEffect(() => () => cancelClose(), []);

    if (categories.length === 0) {
        return null;
    }

    const isCurrentTool = (route: string) => currentPath === route;
    const allTools = categories.flatMap(category => category.groups.flatMap(group => group.tools));
    const navTools = NAV_TOOL_IDS
        .map(id => allTools.find(tool => tool.id === id))
        .filter((tool): tool is NavTool => tool !== undefined);

    return <>
        {openId && createPortal(<div aria-hidden="true" onClick={() => setOpenId(null)} className="fixed inset-0 z-20 bg-brand-primary/25 backdrop-blur-sm"/>, document.body)}
        <nav aria-label="Primary" className="hidden items-center justify-center lg:flex" onMouseLeave={scheduleClose} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) { scheduleClose(); } }}>
            <ul className="flex items-center gap-0.5 xl:gap-1">
                {categories.map((category, index) => {
                    const panelId = `nav-panel-${category.id}`;
                    const triggerId = `nav-trigger-${category.id}`;
                    const isOpen = openId === category.id;
                    const panelWidth = category.groups.length > 1 ? 'max-w-7xl' : 'max-w-2xl';

                    return <li key={category.id}>
                        <button ref={element => { triggers.current[category.id] = element; }} type="button" id={triggerId} aria-expanded={isOpen} aria-controls={panelId} aria-haspopup="true" onMouseEnter={() => open(category.id)} onClick={() => isOpen ? close(category.id) : open(category.id)} onKeyDown={event => onTriggerKeyDown(event, index)} className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-2 text-base font-semibold text-slate-700 transition-colors hover:text-brand-secondary aria-expanded:text-brand-ink xl:px-3 xl:text-lg">
                            {category.name}
                            <ChevronDown aria-hidden="true" size={16} className={cn('transition-transform', isOpen && 'rotate-180')}/>
                        </button>
                        <div ref={element => { panels.current[category.id] = element; }} id={panelId} hidden={!isOpen} role="group" aria-label={category.name} onMouseEnter={cancelClose} onKeyDown={event => { if (event.key === 'Escape') { closeAndRestoreFocus(category.id); } }} className="absolute inset-x-0 top-full z-20 flex justify-center px-4 pt-2 sm:px-6 lg:px-8">
                            <div className={cn('w-full overflow-hidden rounded-2xl border bg-white shadow-2xl', panelWidth)}>
                                {isOpen && <MegaMenuPanel category={category} currentPath={currentPath}/>}
                            </div>
                        </div>
                    </li>;
                })}
                {navTools.map(tool => {
                    const active = isCurrentTool(tool.route);
                    const featured = tool.id === 'create-pdf';

                    return <li key={tool.id}>
                        <Link href={tool.route} aria-current={active ? 'page' : undefined} className={cn('relative inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-2 py-2 text-base font-semibold text-slate-700 transition-colors hover:text-brand-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary xl:px-2.5 xl:text-lg', active && 'text-brand-ink after:absolute after:inset-x-2 after:-bottom-0.5 after:h-0.5 after:rounded-full after:bg-brand-accent')}>
                            {tool.name}
                            {featured && <span className="inline-flex items-center gap-0.5 rounded-full bg-brand-accent/15 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-700"><Star aria-hidden="true" size={10} className="fill-current"/>Featured</span>}
                        </Link>
                    </li>;
                })}
            </ul>
        </nav>
    </>;
}
