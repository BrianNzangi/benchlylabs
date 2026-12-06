import {Link} from '@inertiajs/react';
import {ToolIcon} from '@/components/tools/tool-icon';
import type {Tool} from '@/types';

export type DiscoveryTool = Pick<Tool, 'id' | 'name' | 'route' | 'shortDescription' | 'icon'>;

export function ToolCard({tool, label}: {tool: DiscoveryTool; label?: string}) {
    return <Link
        href={tool.route}
        aria-label={`Open ${tool.name}`}
        className="group flex flex-col rounded-xl border bg-white p-3"
    >
        <div className="flex items-center gap-3">
            <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-brand-secondary/20 text-brand-secondary">
                <ToolIcon icon={tool.icon} size={24}/>
            </span>
            <div className="min-w-0">
                <h3 className="text-lg font-semibold tracking-tight">{tool.name}</h3>
                {label && <p className="mt-0 text-xs font-medium tracking-wide text-(--link)">{label}</p>}
            </div>
        </div>
        <p className="mt-3 flex-1 text-md leading-6 text-slate-600">{tool.shortDescription}</p>
    </Link>;
}
