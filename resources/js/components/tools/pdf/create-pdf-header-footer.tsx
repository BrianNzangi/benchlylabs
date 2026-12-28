import {useState} from 'react';
import {ImagePlus, X} from '@/components/icons';
import type {PdfDocument, PdfImageAsset} from '@/lib/pdf-editor-model';
import {headerFooterDateText, headerFooterContentForPage, resolveHeaderFooterTokens, type HeaderFooterZone, type PdfHeaderFooter} from '@/lib/pdf-header-footer';
import {cn} from '@/lib/utils';

export type HeaderFooterScope = 'all' | 'first';
export type HeaderFooterBand = 'header' | 'footer';
export type HeaderFooterFieldKey = `${HeaderFooterScope}-${HeaderFooterBand}-${'left' | 'center' | 'right'}`;

const COLUMNS: Array<{zone: 'left' | 'center' | 'right'; align: 'left' | 'center' | 'right'}> = [
    {zone: 'left', align: 'left'},
    {zone: 'center', align: 'center'},
    {zone: 'right', align: 'right'},
];

function zoneKey(scope: HeaderFooterScope, band: HeaderFooterBand): 'header' | 'footer' | 'firstHeader' | 'firstFooter' {
    if (scope === 'first') {
        return band === 'header' ? 'firstHeader' : 'firstFooter';
    }

    return band;
}

function fieldKey(scope: HeaderFooterScope, band: HeaderFooterBand, zone: 'left' | 'center' | 'right'): HeaderFooterFieldKey {
    return `${scope}-${band}-${zone}`;
}

function InlineZoneInput({
    raw,
    display,
    align,
    placeholder,
    onFocus,
    onBlur,
    onChange,
}: {
    raw: string;
    display: string;
    align: 'left' | 'center' | 'right';
    placeholder: string;
    onFocus: () => void;
    onBlur: () => void;
    onChange: (value: string) => void;
}) {
    const [focused, setFocused] = useState(false);

    return <input
        value={focused ? raw : display}
        aria-label={placeholder || 'Header or footer text'}
        placeholder={placeholder}
        onFocus={event => {
            setFocused(true);
            onFocus();
            const length = raw.length;
            requestAnimationFrame(() => event.target.setSelectionRange(length, length));
        }}
        onBlur={() => {
            setFocused(false);
            onBlur();
        }}
        onChange={event => onChange(event.target.value)}
        style={{fontFamily: 'Helvetica, Arial, sans-serif', fontSize: 9, lineHeight: 1.25, color: '#6b7280', textAlign: align}}
        className="pointer-events-auto h-7 w-full min-w-0 rounded border border-transparent bg-transparent px-1 outline-none placeholder:text-slate-300 hover:border-dashed hover:border-slate-300 focus:border-brand-secondary focus:bg-(--surface)/90"
    />;
}

type InlineProps = {
    document: PdfDocument;
    pageIndex: number;
    images: PdfImageAsset[];
    readOnly?: boolean;
    onFieldChange?: (scope: HeaderFooterScope, band: HeaderFooterBand, zone: 'left' | 'center' | 'right', value: string) => void;
    onFieldFocus?: (key: HeaderFooterFieldKey) => void;
    onFieldBlur?: () => void;
    onImageClick?: (scope: HeaderFooterScope, band: HeaderFooterBand) => void;
};

export function CreatePdfHeaderFooter({document, pageIndex, images, readOnly = false, onFieldChange, onFieldFocus, onFieldBlur, onImageClick}: InlineProps) {
    const source = document.headerFooter;
    if (!source) {
        return null;
    }

    const zones = headerFooterContentForPage(document, pageIndex);
    const scope: HeaderFooterScope = source.differentFirstPage && pageIndex === 0 ? 'first' : 'all';
    const dateText = headerFooterDateText();

    return <div className={cn('absolute inset-0 z-10', readOnly ? 'pointer-events-none' : 'pointer-events-none')} aria-label="Page header and footer">
        {(['header', 'footer'] as const).map(band => {
            const zone = zones[band];
            const isEmpty = !zone.left && !zone.center && !zone.right && zone.leftImageIndex == null;

            return <div key={band} className={cn('absolute inset-x-[56px] grid grid-cols-3 items-center gap-3', band === 'header' ? 'top-[14px] h-[30px]' : 'bottom-[14px] h-[30px]')}>
                {COLUMNS.map(({zone: column, align}) => {
                    const raw = zone[column];
                    const display = resolveHeaderFooterTokens(raw, document, pageIndex, document.pages.length, dateText);
                    const isLeft = column === 'left';

                    if (isLeft && zone.leftImageIndex != null) {
                        const image = images[zone.leftImageIndex];
                        if (image) {
                            return <button
                                key={column}
                                type="button"
                                title={`Change ${band} image`}
                                disabled={readOnly}
                                onClick={() => onImageClick?.(scope, band)}
                                className={cn('flex h-7 items-center justify-start overflow-hidden rounded px-0.5', !readOnly && 'pointer-events-auto hover:bg-(--surface)/80')}
                            >
                                <img src={image.url} alt="" className="max-h-6 w-auto max-w-full object-contain" draggable={false}/>
                            </button>;
                        }
                    }

                    if (readOnly) {
                        return display.trim() !== ''
                            ? <span key={column} className="truncate px-1 text-[9px] leading-tight" style={{fontFamily: 'Helvetica, Arial, sans-serif', color: '#6b7280', textAlign: align}}>{display}</span>
                            : null;
                    }

                    return <InlineZoneInput
                        key={column}
                        raw={raw}
                        display={display}
                        align={align}
                        placeholder={isLeft && isEmpty ? (band === 'header' ? 'Add header' : 'Add footer') : ''}
                        onFocus={() => onFieldFocus?.(fieldKey(scope, band, column))}
                        onBlur={() => onFieldBlur?.()}
                        onChange={value => onFieldChange?.(scope, band, column, value)}
                    />;
                })}
            </div>;
        })}
    </div>;
}

type SettingsProps = {
    config: PdfHeaderFooter;
    images: PdfImageAsset[];
    activeField: HeaderFooterFieldKey;
    disabled?: boolean;
    onChange: (scope: HeaderFooterScope, band: HeaderFooterBand, zone: 'left' | 'center' | 'right', value: string) => void;
    onDifferentFirstPageChange: (value: boolean) => void;
    onFieldFocus: (key: HeaderFooterFieldKey) => void;
    onFieldBlur: () => void;
    onPickImage: (scope: HeaderFooterScope, band: HeaderFooterBand) => void;
    onRemoveImage: (scope: HeaderFooterScope, band: HeaderFooterBand) => void;
    onInsertToken: (token: '{page}' | '{pages}' | '{title}' | '{date}') => void;
};

export function CreatePdfHeaderFooterSettings({config, images, activeField, disabled = false, onChange, onDifferentFirstPageChange, onFieldFocus, onFieldBlur, onPickImage, onRemoveImage, onInsertToken}: SettingsProps) {
    const [scope, setScope] = useState<HeaderFooterScope>('all');
    const effectiveScope: HeaderFooterScope = config.differentFirstPage ? scope : 'all';
    const tokens: Array<{token: '{page}' | '{pages}' | '{title}' | '{date}'; label: string}> = [
        {token: '{page}', label: 'Page'},
        {token: '{pages}', label: 'Pages'},
        {token: '{title}', label: 'Title'},
        {token: '{date}', label: 'Date'},
    ];

    const renderBand = (band: HeaderFooterBand) => {
        const zone = config[zoneKey(effectiveScope, band)] as HeaderFooterZone;
        return <div key={band} className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">{band}</p>
            <div className="grid grid-cols-3 gap-2">
                {COLUMNS.map(({zone: column}) => {
                    const key = fieldKey(effectiveScope, band, column);
                    if (column === 'left' && zone.leftImageIndex != null) {
                        const image = images[zone.leftImageIndex];
                        return <div key={column} className="flex min-w-0 flex-col gap-1">
                            <span className="text-[10px] font-semibold text-slate-500">Left</span>
                            {image && <img src={image.url} alt="" className="h-8 w-full rounded border bg-white object-contain p-0.5"/>}
                            <div className="flex gap-1">
                                <button type="button" disabled={disabled} onClick={() => onPickImage(effectiveScope, band)} className="rounded border px-1.5 py-1 text-[10px] font-semibold text-slate-600 hover:border-brand-secondary disabled:opacity-40">Replace</button>
                                <button type="button" disabled={disabled} onClick={() => onRemoveImage(effectiveScope, band)} aria-label={`Remove ${band} image`} className="grid size-6 place-items-center rounded border text-slate-500 hover:border-red-300 hover:text-red-600 disabled:opacity-40"><X size={12}/></button>
                            </div>
                        </div>;
                    }

                    return <label key={column} className="min-w-0">
                        <span className="mb-1 block text-[10px] font-semibold capitalize text-slate-500">{column}</span>
                        <input
                            value={zone[column]}
                            disabled={disabled}
                            onFocus={() => onFieldFocus(key)}
                            onBlur={onFieldBlur}
                            onChange={event => onChange(effectiveScope, band, column, event.target.value)}
                            placeholder={column === 'left' ? `Add ${band}` : column}
                            className={cn('min-h-8 w-full rounded-md border bg-white px-2 py-1 text-xs outline-none placeholder:text-slate-300 focus:border-brand-secondary focus:ring-2 focus:ring-brand-secondary/20 disabled:opacity-40', activeField === key && 'border-brand-secondary')}
                        />
                        {column === 'left' && <button type="button" disabled={disabled} onClick={() => onPickImage(effectiveScope, band)} className="mt-1 inline-flex items-center gap-1 text-[10px] font-semibold text-brand-secondary hover:text-brand-ink disabled:opacity-40"><ImagePlus size={12}/>Image / logo</button>}
                    </label>;
                })}
            </div>
        </div>;
    };

    return <div className="space-y-4">
        <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-700">
            <input type="checkbox" checked={config.differentFirstPage} disabled={disabled} onChange={event => onDifferentFirstPageChange(event.target.checked)} className="size-4 rounded border-slate-300 accent-brand-secondary"/>
            Different first page
        </label>
        {config.differentFirstPage && <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1">
            {(['all', 'first'] as const).map(option => <button key={option} type="button" disabled={disabled} onClick={() => setScope(option)} aria-pressed={effectiveScope === option} className={cn('rounded-md px-2 py-1.5 text-xs font-semibold transition-colors disabled:opacity-40', effectiveScope === option ? 'bg-white text-brand-heading shadow-sm' : 'text-slate-600 hover:text-brand-heading')}>{option === 'all' ? 'All pages' : 'First page'}</button>)}
        </div>}
        {renderBand('header')}
        {renderBand('footer')}
        <div>
            <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wide text-slate-500">Insert token</p>
            <div className="flex flex-wrap gap-1.5">
                {tokens.map(({token, label}) => <button key={token} type="button" disabled={disabled} onClick={() => onInsertToken(token)} className="rounded-md border bg-white px-2 py-1 text-[11px] font-semibold text-slate-600 transition-colors hover:border-brand-secondary hover:text-brand-ink disabled:opacity-40">{label}</button>)}
            </div>
        </div>
    </div>;
}
