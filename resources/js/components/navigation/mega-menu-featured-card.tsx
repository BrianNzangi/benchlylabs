import {Link} from '@inertiajs/react';
import {ArrowRight} from 'lucide-react';
import {ToolIcon} from '@/components/tools/tool-icon';
import {cn} from '@/lib/utils';
import type {NavTool} from '@/types';

type Tone = {
    surface: string;
    icon: string;
    chip: string;
};

const tones: Record<string, Tone> = {
    'create-pdf': {
        surface: 'bg-[#F1EAFE] dark:bg-[#2B2140]',
        icon: 'text-[#7C3AED] dark:text-[#C4B5FD]',
        chip: 'bg-[#7C3AED]',
    },
    'ocr-pdf': {
        surface: 'bg-[#FFF0E6] dark:bg-[#3A2620]',
        icon: 'text-[#EA580C] dark:text-[#FDBA74]',
        chip: 'bg-[#EA580C]',
    },
    'protect-pdf': {
        surface: 'bg-[#FFE8EE] dark:bg-[#3B2029]',
        icon: 'text-[#E11D48] dark:text-[#FDA4AF]',
        chip: 'bg-[#E11D48]',
    },
};

const fallbackTone: Tone = {
    surface: 'bg-brand-soft dark:bg-[#172554]',
    icon: 'text-brand-secondary dark:text-[#93C5FD]',
    chip: 'bg-brand-secondary',
};

export function MegaMenuFeaturedCard({tool, active}: {tool: NavTool; active: boolean}) {
    const tone = tones[tool.id] ?? fallbackTone;

    return <Link
        href={tool.route}
        aria-current={active ? 'page' : undefined}
        className="group flex flex-col overflow-hidden rounded-xl border bg-white transition duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary"
    >
        <div aria-hidden="true" className={cn('relative h-36 overflow-hidden p-4', tone.surface)}>
            <span className="absolute -right-7 -top-7 size-24 rounded-full bg-white/40"/>
            <span className="absolute -bottom-9 -left-7 size-24 rounded-full bg-white/30"/>
            <div className="relative mx-auto h-full w-[78%] rounded-t-xl border border-white/80 bg-white/90 p-3 shadow-sm">
                <div className="flex items-center gap-1.5">
                    <span className={cn('grid size-5 shrink-0 place-items-center rounded-md bg-white shadow-sm', tone.icon)}>
                        <ToolIcon icon={tool.icon} size={12}/>
                    </span>
                    <span className="truncate text-[9px] font-bold text-slate-700">{tool.name}</span>
                    <span className={cn('ml-auto rounded px-1.5 py-0.5 text-[6px] font-bold uppercase tracking-wide text-white', tone.chip)}>Open</span>
                </div>
                <div className="mt-2.5 space-y-1.5">
                    <span className="block h-1.5 w-24 rounded-full bg-slate-200"/>
                    <span className="block h-1.5 w-16 rounded-full bg-slate-100"/>
                </div>
                <div className="mt-3 h-11 rounded-md bg-slate-100"/>
            </div>
            <span className={cn('absolute bottom-2.5 right-3 grid size-8 place-items-center rounded-full bg-white shadow-md', tone.icon)}>
                <ToolIcon icon={tool.icon} size={16}/>
            </span>
        </div>
        <div className="flex flex-1 items-start justify-between gap-3 px-4 py-3">
            <div className="min-w-0">
                <h3 className="text-lg font-semibold tracking-tight text-brand-heading">{tool.name}</h3>
                <p className="mt-1 text-sm leading-5 text-slate-500">{tool.shortDescription}</p>
            </div>
            <ArrowRight aria-hidden="true" size={20} className={cn('mt-1 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5', tone.icon)}/>
        </div>
    </Link>;
}
