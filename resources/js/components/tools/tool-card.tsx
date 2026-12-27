import {Link} from '@inertiajs/react';
import {ToolIconTile} from '@/components/tools/tool-icon';
import type {Tool} from '@/types';

export type DiscoveryTool = Pick<Tool, 'id' | 'name' | 'route' | 'shortDescription' | 'icon' | 'iconUrl' | 'iconBackground' | 'artworkUrl' | 'artworkIsCustom' | 'artworkAlt'>;

export function ToolCard({tool, label}: {tool: DiscoveryTool; label?: string}) {
    return <Link
        href={tool.route}
        aria-label={`Open ${tool.name}`}
        className="group flex flex-col rounded-xl border bg-white p-3"
    >
        <div className="flex items-center gap-3">
            <ToolIconTile icon={tool.icon} iconUrl={tool.iconUrl} background={tool.iconBackground} size={24} className="size-12"/>
            <div className="min-w-0">
                <h3 className="text-lg font-semibold tracking-tight">{tool.name}</h3>
                {label && <p className="mt-0 text-xs font-medium tracking-wide text-(--link)">{label}</p>}
            </div>
        </div>
        <p className="mt-3 flex-1 text-md leading-6 text-slate-600">{tool.shortDescription}</p>
    </Link>;
}
