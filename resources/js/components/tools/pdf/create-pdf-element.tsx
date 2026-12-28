import {useEffect, useRef} from 'react';
import type {PdfElement} from '@/lib/pdf-editor-model';

type Props = {
    element: PdfElement;
    scale: number;
    imageUrl?: string;
    editing?: boolean;
    editSelection?: {start: number; end: number} | null;
    onTextChange?: (text: string) => void;
    onTextFocus?: () => void;
    onTextBlur?: () => void;
};

const FONT_FAMILY = 'Helvetica, Arial, sans-serif';

export function CreatePdfElementView({element, scale, imageUrl, editing = false, editSelection = null, onTextChange, onTextFocus, onTextBlur}: Props) {
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    useEffect(() => {
        const textarea = textareaRef.current;
        if (!editing || !textarea) {
            return;
        }

        const length = textarea.value.length;
        const start = Math.max(0, Math.min(editSelection?.start ?? length, length));
        const end = Math.max(start, Math.min(editSelection?.end ?? start, length));
        textarea.focus();
        textarea.setSelectionRange(start, end);
    }, [editing, editSelection]);

    const style = {
        position: 'absolute' as const,
        left: element.x * scale,
        top: element.y * scale,
        width: element.width * scale,
        height: element.height * scale,
        opacity: element.opacity,
    };

    if (['text', 'date', 'time'].includes(element.type)) {
        const textStyle = {
            width: '100%',
            height: '100%',
            fontFamily: FONT_FAMILY,
            fontSize: `${(element.fontSize ?? 14) * scale}px`,
            lineHeight: element.lineHeight ?? 1.3,
            fontWeight: element.bold ? 700 : 400,
            fontStyle: element.italic ? 'italic' : 'normal',
            color: element.color ?? '#111827',
            textAlign: element.align ?? 'left',
            whiteSpace: 'pre-wrap' as const,
            overflow: 'hidden',
            overflowWrap: 'anywhere' as const,
            padding: 0,
            margin: 0,
            background: 'transparent',
            border: 'none',
            outline: 'none',
            resize: 'none' as const,
            display: 'block',
        };

        return <div style={style} data-element-type={element.type}>
            {editing
                ? <textarea
                    ref={textareaRef}
                    aria-label="Edit text"
                    value={element.text ?? ''}
                    style={textStyle}
                    onFocus={() => onTextFocus?.()}
                    onChange={event => onTextChange?.(event.target.value)}
                    onBlur={onTextBlur}
                    onKeyDown={event => {
                        if (event.key === 'Escape') {
                            event.preventDefault();
                            event.currentTarget.blur();
                        }
                    }}
                    onPointerDown={event => event.stopPropagation()}
                />
                : <div style={textStyle}>{element.text}</div>}
        </div>;
    }

    if (element.type === 'image') {
        return <div style={style} data-element-type="image">
            {imageUrl
                ? <img src={imageUrl} alt="" draggable={false} className="h-full w-full select-none" style={{objectFit: 'fill'}}/>
                : <div className="grid h-full w-full place-items-center bg-slate-100 text-[10px] font-semibold text-slate-500">Image</div>}
        </div>;
    }

    if (element.type === 'line') {
        return <div style={style} data-element-type="line">
            <svg width="100%" height="100%" aria-hidden="true">
                <line x1="0" y1="0" x2="100%" y2="100%" stroke={element.stroke ?? '#111827'} strokeWidth={(element.strokeWidth ?? 2) * scale} strokeLinecap="round"/>
            </svg>
        </div>;
    }

    if (element.type === 'check') {
        return <div style={style} data-element-type="check">
            <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                <polyline points="18,55 40,80 82,25" fill="none" stroke={element.stroke ?? '#16a34a'} strokeWidth={(element.strokeWidth ?? 3) * scale} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke"/>
            </svg>
        </div>;
    }

    const fill = element.fill && element.fill !== 'none' ? element.fill : 'transparent';
    const stroke = element.stroke && element.stroke !== 'none' ? element.stroke : 'transparent';

    return <div style={{...style, background: fill, border: `${(element.strokeWidth ?? 2) * scale}px solid ${stroke}`, borderRadius: element.type === 'ellipse' ? '9999px' : undefined}} data-element-type={element.type}/>;
}
