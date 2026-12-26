import {cn} from '@/lib/utils';
import type {DocumentTemplateInfo, PaperSize} from '@/lib/documents/types';

type TemplatePickerProps = {
    templates: DocumentTemplateInfo[];
    value: string;
    paperSize: PaperSize;
    onChange: (id: string) => void;
};

export function TemplatePicker({templates, value, paperSize, onChange}: TemplatePickerProps) {
    const available = templates.filter(template => template.paperSizes.includes(paperSize));

    return <div role="radiogroup" aria-label="Template" className="grid gap-2 sm:grid-cols-2">
        {available.map(template => {
            const selected = template.id === value;

            return <button
                type="button"
                key={template.id}
                role="radio"
                aria-checked={selected}
                onClick={() => onChange(template.id)}
                className={cn(
                    'flex items-start gap-3 rounded-lg border p-3 text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary',
                    selected ? 'border-brand-secondary bg-brand-soft/60 ring-1 ring-brand-secondary' : 'bg-white hover:border-slate-300',
                )}
            >
                <span aria-hidden="true" className="mt-0.5 grid w-10 shrink-0 gap-1 rounded border bg-white p-1.5">
                    <span className="h-1.5 w-6 rounded-sm" style={{backgroundColor: template.accentColor}}/>
                    <span className="h-1 w-8 rounded-sm" style={{backgroundColor: template.ruleColor}}/>
                    <span className="h-1 w-7 rounded-sm" style={{backgroundColor: template.ruleColor}}/>
                    <span className="h-1.5 w-4 self-end rounded-sm" style={{backgroundColor: template.accentColor}}/>
                </span>
                <span>
                    <span className="block text-sm font-semibold text-brand-strong">{template.name}</span>
                    <span className="mt-0.5 block text-xs leading-5 text-slate-500">{template.description}</span>
                </span>
            </button>;
        })}
    </div>;
}
