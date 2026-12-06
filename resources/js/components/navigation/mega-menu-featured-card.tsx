import {Link} from '@inertiajs/react';
import {ArrowRight} from '@/components/icons';
import {ToolIcon} from '@/components/tools/tool-icon';
import {cn} from '@/lib/utils';
import type {NavTool} from '@/types';

type Tone = {
    surface: string;
    icon: string;
};

const tones: Record<string, Tone> = {
    'create-pdf': {
        surface: 'bg-[#F1EAFE] dark:bg-[#2B2140]',
        icon: 'text-[#7C3AED] dark:text-[#C4B5FD]',
    },
    'ocr-pdf': {
        surface: 'bg-[#FFF0E6] dark:bg-[#3A2620]',
        icon: 'text-[#EA580C] dark:text-[#FDBA74]',
    },
    'protect-pdf': {
        surface: 'bg-[#FFE8EE] dark:bg-[#3B2029]',
        icon: 'text-[#E11D48] dark:text-[#FDA4AF]',
    },
};

const fallbackTone: Tone = {
    surface: 'bg-brand-soft dark:bg-[#172554]',
    icon: 'text-brand-secondary dark:text-[#93C5FD]',
};

export function MegaMenuFeaturedCard({tool, active}: {tool: NavTool; active: boolean}) {
    const tone = tones[tool.id] ?? fallbackTone;

    return <Link
        href={tool.route}
        aria-current={active ? 'page' : undefined}
        className="group flex items-center gap-3 rounded-lg border bg-white p-2.5 transition-colors hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary"
    >
        <span className={cn('grid size-10 shrink-0 place-items-center rounded-lg', tone.surface, tone.icon)}>
            <ToolIcon icon={tool.icon} size={18}/>
        </span>
        <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold text-brand-heading">{tool.name}</span>
            <span className="mt-0.5 line-clamp-2 block text-xs leading-5 text-slate-500">{tool.shortDescription}</span>
        </span>
        <ArrowRight aria-hidden="true" size={16} className={cn('shrink-0 transition-transform duration-200 group-hover:translate-x-0.5', tone.icon)}/>
    </Link>;
}
