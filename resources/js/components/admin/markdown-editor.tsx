import {
    Bold,
    Code2,
    Heading2,
    Heading3,
    Italic,
    Link2,
    List,
    ListChecks,
    ListOrdered,
    Minus,
    Quote,
    SquareCode,
    Strikethrough,
    Table2,
    TextAlignCenter,
    TextAlignEnd,
    TextAlignJustify,
    TextAlignStart,
} from '@/components/icons';
import type {IconComponent} from '@/components/icons';
import {Fragment, useRef, useState} from 'react';
import {AdminButton} from '@/components/admin/admin-ui';
import {Field} from '@/components/ui/field';
import {Popover, PopoverContent, PopoverTrigger} from '@/components/ui/popover';
import {Textarea} from '@/components/ui/textarea';
import {
    insertCodeBlock,
    insertHorizontalRule,
    insertTable,
    prefixLines,
    toggleAlignment,
    wrapInline,
    type Alignment,
    type EditResult,
} from '@/lib/markdown-tools';

type Props = {id: string; value: string; onChange: (value: string) => void; error?: string};

type Tool = {
    label: string;
    icon: IconComponent;
    run: (value: string, start: number, end: number) => EditResult;
};

const toolButtonClass = 'grid size-8 place-items-center rounded-md text-[var(--admin-text-secondary)] transition hover:bg-[var(--admin-panel-hover)] hover:text-[var(--admin-text)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--admin-focus)]';

const toolGroups: {label: string; tools: Tool[]}[] = [
    {
        label: 'Text formatting',
        tools: [
            {label: 'Bold', icon: Bold, run: (value, start, end) => wrapInline(value, start, end, '**', '**', 'bold text')},
            {label: 'Italic', icon: Italic, run: (value, start, end) => wrapInline(value, start, end, '_', '_', 'italic text')},
            {label: 'Strikethrough', icon: Strikethrough, run: (value, start, end) => wrapInline(value, start, end, '~~', '~~', 'struck text')},
            {label: 'Inline code', icon: Code2, run: (value, start, end) => wrapInline(value, start, end, '`', '`', 'code')},
            {label: 'Link', icon: Link2, run: (value, start, end) => wrapInline(value, start, end, '[', '](https://example.com)', 'link text')},
        ],
    },
    {
        label: 'Headings',
        tools: [
            {label: 'Heading 2', icon: Heading2, run: (value, start, end) => prefixLines(value, start, end, '## ')},
            {label: 'Heading 3', icon: Heading3, run: (value, start, end) => prefixLines(value, start, end, '### ')},
        ],
    },
    {
        label: 'Lists',
        tools: [
            {label: 'Bulleted list', icon: List, run: (value, start, end) => prefixLines(value, start, end, '- ')},
            {label: 'Numbered list', icon: ListOrdered, run: (value, start, end) => prefixLines(value, start, end, index => `${index + 1}. `)},
            {label: 'Task list', icon: ListChecks, run: (value, start, end) => prefixLines(value, start, end, '- [ ] ')},
        ],
    },
    {
        label: 'Blocks',
        tools: [
            {label: 'Blockquote', icon: Quote, run: (value, start, end) => prefixLines(value, start, end, '> ')},
            {label: 'Code block', icon: SquareCode, run: insertCodeBlock},
            {label: 'Horizontal rule', icon: Minus, run: insertHorizontalRule},
        ],
    },
];

const alignments: {label: string; icon: IconComponent; value: Alignment}[] = [
    {label: 'Align left', icon: TextAlignStart, value: 'start'},
    {label: 'Align center', icon: TextAlignCenter, value: 'center'},
    {label: 'Align right', icon: TextAlignEnd, value: 'end'},
    {label: 'Justify text', icon: TextAlignJustify, value: 'justify'},
];

function ToolButton({label, icon: Icon, onClick}: {label: string; icon: IconComponent; onClick: () => void}) {
    return <button type="button" onClick={onClick} aria-label={label} title={label} className={toolButtonClass}>
        <Icon aria-hidden="true" size={17}/>
    </button>;
}

function TableTool({onInsert}: {onInsert: (columns: number, rows: number) => void}) {
    const [open, setOpen] = useState(false);
    const [columns, setColumns] = useState('2');
    const [rows, setRows] = useState('2');

    return <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
            <button type="button" aria-label="Insert table" title="Insert table" className={toolButtonClass}>
                <Table2 aria-hidden="true" size={17}/>
            </button>
        </PopoverTrigger>
        <PopoverContent className="admin-shell w-64 rounded-lg border border-[var(--admin-border)] bg-[var(--admin-panel)] p-4 shadow-[var(--admin-shadow-pop)]">
            <p className="text-[13px] font-semibold text-[var(--admin-text)]">Insert table</p>
            <p className="mt-1 text-[11px] leading-4 text-[var(--admin-text-muted)]">Rows include the header row.</p>
            <div className="mt-3 grid grid-cols-2 gap-3">
                <label className="grid gap-1.5 text-xs">
                    <span className="font-medium text-[var(--admin-text-secondary)]">Columns</span>
                    <select value={columns} onChange={event => setColumns(event.target.value)} className="h-9 w-full rounded-lg border border-[var(--admin-border)] bg-[var(--admin-panel)] px-2.5 text-[13px] text-[var(--admin-text)] outline-none focus:border-[var(--admin-accent)]">
                        {[2, 3, 4, 5, 6].map(value => <option key={value} value={value}>{value}</option>)}
                    </select>
                </label>
                <label className="grid gap-1.5 text-xs">
                    <span className="font-medium text-[var(--admin-text-secondary)]">Rows</span>
                    <select value={rows} onChange={event => setRows(event.target.value)} className="h-9 w-full rounded-lg border border-[var(--admin-border)] bg-[var(--admin-panel)] px-2.5 text-[13px] text-[var(--admin-text)] outline-none focus:border-[var(--admin-accent)]">
                        {[2, 3, 4, 5, 6].map(value => <option key={value} value={value}>{value}</option>)}
                    </select>
                </label>
            </div>
            <AdminButton type="button" className="mt-4 w-full" onClick={() => {
                onInsert(Number(columns), Number(rows));
                setOpen(false);
            }}>Insert table</AdminButton>
        </PopoverContent>
    </Popover>;
}

export function MarkdownEditor({id, value, onChange, error}: Props) {
    const textarea = useRef<HTMLTextAreaElement>(null);
    const words = value.trim() === '' ? 0 : value.trim().split(/\s+/).length;

    const applyEdit = (result: EditResult) => {
        onChange(result.value);
        window.requestAnimationFrame(() => {
            const element = textarea.current;

            if (!element) {
                return;
            }

            element.focus();
            element.setSelectionRange(result.selectionStart, result.selectionEnd);
        });
    };

    const applyTool = (tool: Tool) => {
        const element = textarea.current;

        if (!element) {
            return;
        }

        applyEdit(tool.run(value, element.selectionStart, element.selectionEnd));
    };

    const applyAlignment = (alignment: Alignment) => {
        const element = textarea.current;

        if (!element) {
            return;
        }

        applyEdit(toggleAlignment(value, element.selectionStart, element.selectionEnd, alignment));
    };

    const insertTableAtSelection = (columns: number, rows: number) => {
        const element = textarea.current;

        if (!element) {
            return;
        }

        applyEdit(insertTable(value, element.selectionStart, element.selectionEnd, columns, rows));
    };

    return <Field label="Body" htmlFor={id} error={error} hint={`${words} ${words === 1 ? 'word' : 'words'} · Markdown supported, including tables and text alignment; raw HTML is stripped.`}>
        <div className="overflow-hidden rounded-lg border border-[var(--admin-border)] bg-[var(--admin-panel)] shadow-xs focus-within:border-[var(--admin-accent)] focus-within:ring-2 focus-within:ring-[var(--admin-ring)]">
            <div role="toolbar" aria-label="Markdown formatting" className="flex flex-wrap items-center gap-1 border-b border-[var(--admin-border)] bg-[var(--admin-panel-muted)] p-1.5">
                {toolGroups.map((group, groupIndex) => <Fragment key={group.label}>
                    {groupIndex > 0 && <span aria-hidden="true" className="mx-1 h-5 w-px bg-[var(--admin-border)]"/>}
                    <div role="group" aria-label={group.label} className="flex flex-wrap items-center gap-1">
                        {group.tools.map(tool => <ToolButton key={tool.label} label={tool.label} icon={tool.icon} onClick={() => applyTool(tool)}/>)}
                        {group.label === 'Blocks' && <TableTool onInsert={insertTableAtSelection}/>}
                    </div>
                </Fragment>)}
                <span aria-hidden="true" className="mx-1 h-5 w-px bg-[var(--admin-border)]"/>
                <div role="group" aria-label="Text alignment" className="flex flex-wrap items-center gap-1">
                    {alignments.map(alignment => <ToolButton key={alignment.value} label={alignment.label} icon={alignment.icon} onClick={() => applyAlignment(alignment.value)}/>)}
                </div>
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
