import {ArrowDown, ArrowUp, Trash2} from '@/components/icons';
import type {ReactNode} from 'react';
import {SelectField} from '@/components/ui/select-field';
import type {PdfDocument, PdfElement, PdfOrientation, PdfPageSize} from '@/lib/pdf-editor-model';
import type {CreatePdfLimits} from '@/types';

type Props = {
    element: PdfElement | null;
    pageIndex: number;
    document: PdfDocument;
    limits: CreatePdfLimits;
    onUpdate: (patch: Partial<PdfElement>) => void;
    onRemove: () => void;
    onLayer: (direction: 'forward' | 'backward') => void;
    onPageSize: (pageSize: PdfPageSize) => void;
    onOrientation: (orientation: PdfOrientation) => void;
};

function Field({label, children}: {label: string; children: ReactNode}) {
    return <label className="block">
        <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wide text-slate-500">{label}</span>
        {children}
    </label>;
}

function ColorPalette({label, value, colors, allowNone = false, onChange}: {label: string; value?: string; colors: string[]; allowNone?: boolean; onChange: (color: string) => void}) {
    return <div>
        <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wide text-slate-500">{label}</span>
        <div className="flex flex-wrap gap-1.5">
            {allowNone && <button type="button" onClick={() => onChange('none')} aria-pressed={value === 'none'} title="No color" className={`grid size-6 place-items-center rounded-full border bg-white text-[10px] font-bold text-slate-500 ${value === 'none' ? 'ring-2 ring-brand-secondary ring-offset-1' : ''}`}>—</button>}
            {colors.map(color => <button key={color} type="button" onClick={() => onChange(color)} aria-pressed={value === color} aria-label={`${label} ${color}`} title={color} className={`size-6 rounded-full border border-black/10 ${value === color ? 'ring-2 ring-brand-secondary ring-offset-1' : ''}`} style={{backgroundColor: color}}/>)}
        </div>
    </div>;
}

function OpacityControl({value, onChange}: {value: number; onChange: (opacity: number) => void}) {
    return <Field label={`Opacity ${Math.round(value * 100)}%`}>
        <input type="range" min={0.05} max={1} step={0.05} value={value} onChange={event => onChange(Number(event.target.value))} className="w-full accent-brand-secondary"/>
    </Field>;
}

export function CreatePdfInspector({element, pageIndex, document, limits, onUpdate, onRemove, onLayer, onPageSize, onOrientation}: Props) {
    return <div aria-label="Element properties" className="space-y-5">
        <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-brand-ink">Properties</h3>
            <p className="mt-1 text-sm text-slate-500">{element ? 'Selected element' : `Page ${pageIndex + 1} settings`}</p>
        </div>

        {!element
            ? <div className="space-y-4">
                <SelectField label="Page size" value={document.pageSize} onValueChange={value => onPageSize(value as PdfPageSize)} options={limits.pageSizes.map(size => ({value: size.id, label: size.label}))}/>
                <div>
                    <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wide text-slate-500">Orientation</span>
                    <div className="grid grid-cols-2 gap-2">
                        {(['portrait', 'landscape'] as PdfOrientation[]).map(orientation => <button key={orientation} type="button" onClick={() => onOrientation(orientation)} aria-pressed={document.orientation === orientation} className={`rounded-lg border px-3 py-2 text-sm font-semibold capitalize ${document.orientation === orientation ? 'border-brand-secondary bg-brand-soft text-brand-ink' : 'text-slate-600'}`}>{orientation}</button>)}
                    </div>
                </div>
                <p className="rounded-lg bg-slate-50 p-3 text-xs leading-5 text-slate-500">Select an element on the page to edit its color, size, opacity and layer.</p>
            </div>
            : <div className="space-y-4">
                {['rectangle', 'ellipse'].includes(element.type) && <>
                    <ColorPalette label="Fill" value={element.fill} colors={limits.colors} allowNone onChange={fill => onUpdate({fill})}/>
                    <ColorPalette label="Stroke" value={element.stroke} colors={limits.colors} allowNone onChange={stroke => onUpdate({stroke})}/>
                    <Field label={`Stroke width ${element.strokeWidth ?? 2} pt`}>
                        <input type="range" min={0} max={12} step={0.5} value={element.strokeWidth ?? 2} onChange={event => onUpdate({strokeWidth: Number(event.target.value)})} className="w-full accent-brand-secondary"/>
                    </Field>
                </>}

                {['line', 'check'].includes(element.type) && <>
                    <ColorPalette label="Stroke" value={element.stroke} colors={limits.colors} onChange={stroke => onUpdate({stroke})}/>
                    <Field label={`Stroke width ${element.strokeWidth ?? 2} pt`}>
                        <input type="range" min={0.5} max={12} step={0.5} value={element.strokeWidth ?? 2} onChange={event => onUpdate({strokeWidth: Number(event.target.value)})} className="w-full accent-brand-secondary"/>
                    </Field>
                </>}

                {element.type === 'image' && <p className="rounded-lg bg-slate-50 p-3 text-xs text-slate-500">Images are embedded as JPEG in the generated PDF.</p>}

                <OpacityControl value={element.opacity} onChange={opacity => onUpdate({opacity})}/>

                <div className="grid grid-cols-3 gap-2 border-t pt-3">
                    <button type="button" onClick={() => onLayer('forward')} className="inline-flex items-center justify-center gap-1 rounded-lg border px-2 py-2 text-xs font-semibold text-slate-600 hover:text-brand-secondary" title="Bring forward"><ArrowUp size={14}/>Front</button>
                    <button type="button" onClick={() => onLayer('backward')} className="inline-flex items-center justify-center gap-1 rounded-lg border px-2 py-2 text-xs font-semibold text-slate-600 hover:text-brand-secondary" title="Send backward"><ArrowDown size={14}/>Back</button>
                    <button type="button" onClick={onRemove} className="inline-flex items-center justify-center gap-1 rounded-lg border border-red-200 px-2 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"><Trash2 size={14}/>Delete</button>
                </div>
            </div>}
    </div>;
}
