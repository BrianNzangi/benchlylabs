import type {DragEvent, InputHTMLAttributes, ReactNode} from 'react';
import {UploadCloud} from 'lucide-react';
import {cn} from '@/lib/utils';

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'onChange'> & {
    onFiles: (files: File[]) => void;
    isDragging?: boolean;
    title?: string;
    actionLabel?: string;
    description?: ReactNode;
    hint?: ReactNode;
    media?: ReactNode;
    showOr?: boolean;
    actionIcon?: ReactNode;
};

export function FileDropZone({onFiles, isDragging = false, className, accept, disabled, multiple, title = 'Drop your file here', actionLabel = 'Choose File', description, hint, media, showOr = true, actionIcon, ...props}: Props) {
    const drop = (event: DragEvent<HTMLLabelElement>) => { event.preventDefault(); if (!disabled) onFiles(Array.from(event.dataTransfer.files)); };
    return <label onDragOver={event => event.preventDefault()} onDrop={drop} className={cn('flex min-h-72 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed bg-white p-6 text-center transition-colors focus-within:outline-2 focus-within:outline-brand-secondary', isDragging && 'border-brand-secondary bg-brand-soft', disabled && 'cursor-not-allowed opacity-60', className)}>
        {media ?? <UploadCloud aria-hidden="true" className="text-brand-secondary" size={36}/>}
        {title && <strong className={cn('text-lg', media ? 'mt-1' : 'mt-3')}>{title}</strong>}{description && <span className="mt-1 max-w-md text-sm text-slate-500">{description}</span>}{showOr && <span className="mt-2 text-sm text-slate-500">or</span>}<span className="mt-3 inline-flex items-center gap-2 rounded-lg bg-brand-secondary px-5 py-3 font-semibold text-white transition-colors hover:bg-brand-primary">{actionIcon}{actionLabel}</span>{hint && <span className="mt-4 text-sm text-slate-600">{hint}</span>}
        <input {...props} type="file" accept={accept} disabled={disabled} multiple={multiple} className="sr-only" onChange={event => {
            const files = Array.from(event.target.files ?? []);
            event.currentTarget.value = '';
            onFiles(files);
        }}/>
    </label>;
}
