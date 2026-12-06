import {Columns2, File, FileText, Heading1, LayoutTemplate, ListChecks, Mail, Receipt} from '@/components/icons';
import {useState} from 'react';
import {Popover, PopoverContent, PopoverTrigger} from '@/components/ui/popover';
import {ToolToolbarButton} from '@/components/tools/tool-toolbar';
import {PDF_LAYOUTS, type PdfLayoutId} from '@/lib/pdf-editor-model';

const icons = {
    blank: File,
    title: Heading1,
    report: FileText,
    'two-column': Columns2,
    letter: Mail,
    checklist: ListChecks,
    invoice: Receipt,
} satisfies Record<PdfLayoutId, typeof File>;

export function CreatePdfLayoutPicker({onApply}: {onApply: (layout: PdfLayoutId) => void}) {
    const [open, setOpen] = useState(false);

    return <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
            <ToolToolbarButton icon={<LayoutTemplate aria-hidden="true" size={16}/>} aria-label="Apply a page layout" aria-expanded={open}>
                <span className="hidden md:inline">Layouts</span>
            </ToolToolbarButton>
        </PopoverTrigger>
        <PopoverContent className="w-80 p-2" align="start">
            <div className="px-2 py-1.5">
                <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">Page layouts</p>
                <p className="mt-1 text-xs leading-5 text-slate-500">Replaces the current page. You can undo the change.</p>
            </div>
            <div className="grid gap-0.5">
                {PDF_LAYOUTS.map(layout => {
                    const Icon = icons[layout.id];

                    return <button
                        key={layout.id}
                        type="button"
                        onClick={() => {
                            onApply(layout.id);
                            setOpen(false);
                        }}
                        className="flex w-full items-start gap-2 rounded-md p-2 text-left transition-colors hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary"
                    >
                        <Icon aria-hidden="true" size={16} className="mt-0.5 shrink-0 text-brand-secondary"/>
                        <span className="min-w-0">
                            <span className="block text-sm font-semibold text-brand-strong">{layout.name}</span>
                            <span className="block text-xs leading-5 text-slate-500">{layout.description}</span>
                        </span>
                    </button>;
                })}
            </div>
        </PopoverContent>
    </Popover>;
}
