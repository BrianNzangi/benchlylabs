import {Link} from '@inertiajs/react';
import {Search, X} from '@/components/icons';
import {useEffect, useMemo, useRef, useState} from 'react';
import {ToolIcon} from '@/components/tools/tool-icon';
import type {NavTool} from '@/types';

type Props = {tools: NavTool[]; open: boolean; onClose: () => void};

export function ToolSearchDialog({tools, open, onClose}: Props) {
    const [query, setQuery] = useState('');
    const input = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (!open) {
            return;
        }

        setQuery('');
        const close = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                onClose();
            }
        };
        const focus = window.setTimeout(() => input.current?.focus(), 0);
        document.addEventListener('keydown', close);
        document.body.style.overflow = 'hidden';

        return () => {
            document.removeEventListener('keydown', close);
            document.body.style.overflow = '';
            window.clearTimeout(focus);
        };
    }, [open, onClose]);

    const results = useMemo(() => {
        const term = query.trim().toLowerCase();

        return term === ''
            ? tools
            : tools.filter(tool => `${tool.name} ${tool.shortDescription}`.toLowerCase().includes(term));
    }, [query, tools]);

    if (!open) {
        return null;
    }

    return <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 p-4 pt-20 backdrop-blur-sm sm:pt-28" onClick={onClose}>
        <div role="dialog" aria-modal="true" aria-labelledby="tool-search-title" className="w-full max-w-xl overflow-hidden rounded-2xl border bg-white shadow-2xl" onClick={event => event.stopPropagation()}>
            <h2 id="tool-search-title" className="sr-only">Search PDF tools</h2>
            <div className="flex items-center gap-3 border-b px-4">
                <Search aria-hidden="true" size={20} className="shrink-0 text-slate-400"/>
                <input
                    ref={input}
                    type="search"
                    value={query}
                    onChange={event => setQuery(event.target.value)}
                    placeholder="Search PDF tools…"
                    aria-label="Search PDF tools"
                    className="h-14 w-full bg-transparent text-base outline-none placeholder:text-slate-400"
                />
                <button type="button" onClick={onClose} aria-label="Close search" className="grid size-9 shrink-0 place-items-center rounded-md text-slate-500 transition-colors hover:text-brand-secondary">
                    <X aria-hidden="true" size={18}/>
                </button>
            </div>
            <p aria-live="polite" className="px-4 pt-3 text-xs font-semibold uppercase tracking-wide text-slate-500">{results.length} {results.length === 1 ? 'tool' : 'tools'}</p>
            <ul className="max-h-[min(60vh,26rem)] overflow-y-auto p-2">
                {results.map(tool => <li key={tool.id}>
                    <Link href={tool.route} onClick={onClose} className="group flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary">
                        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-[var(--accent)] text-[var(--primary)]"><ToolIcon icon={tool.icon} size={18}/></span>
                        <span className="min-w-0">
                            <span className="block text-sm font-semibold text-brand-strong transition-colors group-hover:text-brand-secondary">{tool.name}</span>
                            <span className="block truncate text-xs text-slate-500">{tool.shortDescription}</span>
                        </span>
                    </Link>
                </li>)}
            </ul>
            {results.length === 0 && <p className="px-4 pb-5 text-sm text-slate-500">No tools match “{query.trim()}”.</p>}
        </div>
    </div>;
}
