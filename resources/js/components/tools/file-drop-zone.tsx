import type {DragEvent, InputHTMLAttributes} from 'react';
import {UploadCloud} from 'lucide-react';
import {cn} from '@/lib/utils';

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'onChange'> & {
    onFiles: (files: File[]) => void;
    isDragging?: boolean;
    title?: string;
    actionLabel?: string;
};

export function FileDropZone({onFiles, isDragging = false, className, accept, disabled, multiple, title = 'Drop your file here', actionLabel = 'Choose File', ...props}: Props) {
    const drop = (event: DragEvent<HTMLLabelElement>) => { event.preventDefault(); if (!disabled) onFiles(Array.from(event.dataTransfer.files)); };
    return <label onDragOver={event => event.preventDefault()} onDrop={drop} className={cn('flex min-h-72 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed bg-white p-6 text-center transition-colors focus-within:outline-2 focus-within:outline-brand-secondary', isDragging && 'border-brand-secondary bg-brand-soft', disabled && 'cursor-not-allowed opacity-60', className)}>
        <UploadCloud aria-hidden="true" className="text-brand-secondary" size={36}/><strong className="mt-3 text-lg">{title}</strong><span className="mt-1 text-sm text-slate-500">or</span><span className="mt-3 rounded-lg bg-brand-secondary px-5 py-3 font-semibold text-white">{actionLabel}</span>
        <input {...props} type="file" accept={accept} disabled={disabled} multiple={multiple} className="sr-only" onChange={event => onFiles(Array.from(event.target.files ?? []))}/>
    </label>;
}
