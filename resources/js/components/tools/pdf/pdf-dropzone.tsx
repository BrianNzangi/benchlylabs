import {UploadCloud} from 'lucide-react';
import {useRef, useState} from 'react';
import {cn} from '@/lib/utils';

type Props = {onFiles: (files: File[]) => void; disabled: boolean; multiple?: boolean; variant?: 'muted' | 'white'};

export function PdfDropzone({onFiles, disabled, multiple = true, variant = 'muted'}: Props) {
    const input = useRef<HTMLInputElement>(null);
    const [over, setOver] = useState(false);

    return <div className={cn('rounded-xl border-2 border-dashed p-8 text-center transition', over ? 'border-brand-secondary bg-brand-soft' : variant === 'white' ? 'border-slate-300 bg-white' : 'border-slate-300 bg-slate-50')} onDragEnter={event => { event.preventDefault(); setOver(true); }} onDragOver={event => event.preventDefault()} onDragLeave={() => setOver(false)} onDrop={event => { event.preventDefault(); setOver(false); if (! disabled) onFiles(Array.from(event.dataTransfer.files)); }}>
        <UploadCloud className="mx-auto text-brand-secondary" size={36}/><p className="mt-3 font-semibold">Drop {multiple ? 'PDF files' : 'a PDF'} here</p><p className="mt-1 text-sm text-slate-500">or choose {multiple ? 'files' : 'a file'} from your device</p><button type="button" disabled={disabled} onClick={() => input.current?.click()} className="mt-4 rounded-lg bg-brand-secondary px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-primary disabled:cursor-not-allowed disabled:opacity-50">Choose {multiple ? 'PDFs' : 'PDF'}</button><input ref={input} className="sr-only" type="file" accept="application/pdf,.pdf" multiple={multiple} disabled={disabled} onChange={event => { onFiles(Array.from(event.target.files ?? [])); event.target.value = ''; }}/>
    </div>;
}
