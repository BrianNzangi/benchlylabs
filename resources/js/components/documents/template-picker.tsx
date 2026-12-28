import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from '@/components/ui/select';
import type {DocumentTemplateInfo, PaperSize} from '@/lib/documents/types';

type TemplatePickerProps = {
    templates: DocumentTemplateInfo[];
    value: string;
    paperSize: PaperSize;
    onChange: (id: string) => void;
};

export function TemplatePicker({templates, value, paperSize, onChange}: TemplatePickerProps) {
    const available = templates.filter(template => template.paperSizes.includes(paperSize));
    const selected = available.find(template => template.id === value) ?? available[0];

    return <Select value={value} onValueChange={onChange}>
        <SelectTrigger id="document-template" aria-label="Template">
            <SelectValue placeholder="Choose a template">{selected?.name ?? 'Choose a template'}</SelectValue>
        </SelectTrigger>
        <SelectContent>
            {available.map(template => <SelectItem key={template.id} value={template.id} className="items-start py-2.5">
                <span className="flex items-start gap-3">
                    <span aria-hidden="true" className="mt-0.5 grid w-9 shrink-0 gap-1 rounded border bg-white p-1.5">
                        <span className="h-1.5 w-5 rounded-sm" style={{backgroundColor: template.accentColor}}/>
                        <span className="h-1 w-7 rounded-sm" style={{backgroundColor: template.ruleColor}}/>
                        <span className="h-1 w-6 rounded-sm" style={{backgroundColor: template.ruleColor}}/>
                        <span className="h-1.5 w-4 self-end rounded-sm" style={{backgroundColor: template.accentColor}}/>
                    </span>
                    <span className="min-w-0">
                        <span className="block text-sm font-semibold text-brand-strong">{template.name}</span>
                        <span className="mt-0.5 block text-xs leading-5 text-slate-500">{template.description}</span>
                    </span>
                </span>
            </SelectItem>)}
        </SelectContent>
    </Select>;
}
