import {Bold, Italic} from '@/components/icons';
import {SelectField} from '@/components/ui/select-field';
import {FLOW_BLOCK_STYLE_IDS, FLOW_BLOCK_STYLES, FONT_FAMILY_LABELS, type FlowBlockStyle, type FlowFormatState} from '@/lib/pdf-flow';
import type {PdfAlign} from '@/lib/pdf-editor-model';

type Props = {
    format: FlowFormatState;
    fontFamilies: string[];
    fontSizes: number[];
    colors: string[];
    disabled?: boolean;
    onFontFamilyChange: (family: string) => void;
    onStyleChange: (style: FlowBlockStyle) => void;
    onFontSizeChange: (size: number) => void;
    onToggleBold: () => void;
    onToggleItalic: () => void;
    onAlignChange: (align: PdfAlign) => void;
    onColorChange: (color: string) => void;
};

export function CreatePdfTextFormatting({
    format,
    fontFamilies,
    fontSizes,
    colors,
    disabled = false,
    onFontFamilyChange,
    onStyleChange,
    onFontSizeChange,
    onToggleBold,
    onToggleItalic,
    onAlignChange,
    onColorChange,
}: Props) {
    return <section aria-label="Text formatting" className="space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-brand-ink">Text formatting</h3>

        <SelectField
            label="Font"
            value={format.fontFamily}
            onValueChange={onFontFamilyChange}
            options={fontFamilies.map(family => ({value: family, label: FONT_FAMILY_LABELS[family] ?? family}))}
        />

        <SelectField
            label="Text style"
            value={format.block}
            onValueChange={value => onStyleChange(value as FlowBlockStyle)}
            options={FLOW_BLOCK_STYLE_IDS.map(style => ({value: style, label: FLOW_BLOCK_STYLES[style].label}))}
        />

        <SelectField
            label="Font size"
            value={String(format.fontSize)}
            onValueChange={value => onFontSizeChange(Number(value))}
            options={(fontSizes.includes(format.fontSize) ? fontSizes : [...fontSizes, format.fontSize].sort((first, second) => first - second)).map(size => ({value: String(size), label: `${size} pt`}))}
        />

        <div className="grid grid-cols-2 gap-2">
            <button
                type="button"
                onClick={onToggleBold}
                disabled={disabled}
                aria-pressed={format.bold}
                className={`inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-semibold transition-colors disabled:opacity-40 ${format.bold ? 'border-brand-secondary bg-brand-soft text-brand-ink' : 'text-slate-600 hover:border-slate-300'}`}
            >
                <Bold size={15}/>Bold
            </button>
            <button
                type="button"
                onClick={onToggleItalic}
                disabled={disabled}
                aria-pressed={format.italic}
                className={`inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-semibold transition-colors disabled:opacity-40 ${format.italic ? 'border-brand-secondary bg-brand-soft text-brand-ink' : 'text-slate-600 hover:border-slate-300'}`}
            >
                <Italic size={15}/>Italic
            </button>
        </div>

        <div>
            <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wide text-slate-500">Alignment</span>
            <div className="grid grid-cols-3 gap-2">
                {(['left', 'center', 'right'] as const).map(align => <button
                    key={align}
                    type="button"
                    onClick={() => onAlignChange(align)}
                    disabled={disabled}
                    aria-pressed={format.align === align}
                    className={`min-h-9 rounded-lg border px-2 py-2 text-xs font-semibold capitalize transition-colors disabled:opacity-40 ${format.align === align ? 'border-brand-secondary bg-brand-soft text-brand-ink' : 'text-slate-600 hover:border-slate-300'}`}
                >{align}</button>)}
            </div>
        </div>

        <div>
            <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wide text-slate-500">Text color</span>
            <div className="flex flex-wrap gap-1.5">
                {colors.map(color => <button
                    key={color}
                    type="button"
                    onClick={() => onColorChange(color)}
                    disabled={disabled}
                    aria-label={`Text color ${color}`}
                    aria-pressed={format.color === color.toLowerCase()}
                    title={color}
                    className={`size-6 rounded-full border border-black/10 transition-shadow disabled:opacity-40 ${format.color === color.toLowerCase() ? 'ring-2 ring-brand-secondary ring-offset-1' : ''}`}
                    style={{backgroundColor: color}}
                />)}
            </div>
        </div>

    </section>;
}
