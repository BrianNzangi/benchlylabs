import type {ReactNode} from 'react';
import {ToolSidebarSection} from '@/components/tools/tool-sidebar';

type Props = {
    id: string;
    value: string;
    onChange: (value: string) => void;
    extension: string;
    placeholder?: string;
    help?: ReactNode;
    title?: string;
    disabled?: boolean;
    maxLength?: number;
};

export function OutputFileNameField({
    id,
    value,
    onChange,
    extension,
    placeholder = 'document',
    help,
    title = 'Output file name',
    disabled = false,
    maxLength = 100,
}: Props) {
    return <ToolSidebarSection title={title}>
        <label htmlFor={id} className="sr-only">{title}</label>
        <div className="flex items-center overflow-hidden rounded-lg border bg-white focus-within:border-brand-secondary focus-within:ring-2 focus-within:ring-brand-secondary/20">
            <input
                id={id}
                value={value}
                onChange={event => onChange(event.target.value)}
                maxLength={maxLength}
                placeholder={placeholder}
                disabled={disabled}
                className="min-w-0 flex-1 bg-transparent px-3 py-2 text-sm outline-none placeholder:text-slate-400 disabled:bg-slate-50"
            />
            <span className="border-l px-3 py-2 text-sm text-slate-500">.{extension.replace(/^\./, '')}</span>
        </div>
        {help && <p className="mt-1.5 text-sm leading-6 text-slate-600">{help}</p>}
    </ToolSidebarSection>;
}
