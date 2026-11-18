import {Bold, Code2, Heading2, Italic, Link2, List} from 'lucide-react';
import {useRef} from 'react';
import {Field} from '@/components/ui/field';
import {Textarea} from '@/components/ui/textarea';

type Props = {id: string; value: string; onChange: (value: string) => void; error?: string};

type Tool = {
    label: string;
    icon: typeof Bold;
    before: string;
    after?: string;
    placeholder?: string;
    block?: boolean;
};

const tools: Tool[] = [
    {label: 'Heading', icon: Heading2, before: '## ', placeholder: 'Heading', block: true},
    {label: 'Bold', icon: Bold, before: '**', after: '**', placeholder: 'bold text'},
    {label: 'Italic', icon: Italic, before: '_', after: '_', placeholder: 'italic text'},
    {label: 'Link', icon: Link2, before: '[', after: '](https://example.com)', placeholder: 'link text'},
    {label: 'Bulleted list', icon: List, before: '- ', placeholder: 'List item', block: true},
    {label: 'Code', icon: Code2, before: '`', after: '`', placeholder: 'code'},
];

export function MarkdownEditor({id, value, onChange, error}: Props) {
    const textarea = useRef<HTMLTextAreaElement>(null);
    const words = value.trim() === '' ? 0 : value.trim().split(/\s+/).length;

    const apply = (tool: Tool) => {
        const element = textarea.current;

        if (!element) {
            return;
        }

        const start = element.selectionStart;
        const end = element.selectionEnd;
        const selected = value.slice(start, end) || tool.placeholder || '';

        if (tool.block) {
            const lineStart = value.lastIndexOf('\n', start - 1) + 1;
            const next = `${value.slice(0, lineStart)}${tool.before}${value.slice(lineStart)}`;
            onChange(next);
            window.requestAnimationFrame(() => {
                element.focus();
                element.setSelectionRange(start + tool.before.length, end + tool.before.length);
            });

            return;
        }

        const next = `${value.slice(0, start)}${tool.before}${selected}${tool.after ?? ''}${value.slice(end)}`;
        onChange(next);
        window.requestAnimationFrame(() => {
            element.focus();
            element.setSelectionRange(start + tool.before.length, start + tool.before.length + selected.length);
        });
    };

    return <Field label="Body" htmlFor={id} error={error} hint={`${words} ${words === 1 ? 'word' : 'words'} · Markdown supported; raw HTML is stripped.`}>
        <div className="overflow-hidden rounded-lg border bg-white shadow-xs focus-within:border-brand-secondary focus-within:ring-2 focus-within:ring-brand-secondary/20">
            <div role="toolbar" aria-label="Markdown formatting" className="flex flex-wrap gap-1 border-b bg-slate-50 p-2">
                {tools.map(tool => {
                    const Icon = tool.icon;

                    return <button key={tool.label} type="button" onClick={() => apply(tool)} aria-label={tool.label} title={tool.label} className="grid size-9 place-items-center rounded-md text-slate-600 hover:bg-slate-100 hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary">
                        <Icon aria-hidden="true" size={17}/>
                    </button>;
                })}
            </div>
            <Textarea
                ref={textarea}
                id={id}
                name="body"
                value={value}
                onChange={event => onChange(event.target.value)}
                required
                rows={18}
                placeholder="Write the content in Markdown…"
                className="min-h-80 resize-y rounded-none border-0 shadow-none focus:ring-0"
            />
        </div>
    </Field>;
}
