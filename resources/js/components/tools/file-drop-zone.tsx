import type {DragEvent, InputHTMLAttributes, ReactNode} from 'react';
import {LockKeyhole, TickDouble04, Upload, UploadCloud} from '@/components/icons';
import {cn} from '@/lib/utils';

export type FileDropNote = string | {content: ReactNode; icon?: 'check' | 'privacy'};

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'onChange'> & {
    onFiles: (files: File[]) => void;
    isDragging?: boolean;
    title?: string;
    actionLabel?: string;
    description?: ReactNode;
    hint?: ReactNode;
    notes?: FileDropNote[];
    notesExtra?: ReactNode;
    media?: ReactNode;
    showOr?: boolean;
    actionIcon?: ReactNode;
    /**
     * `hero` matches the homepage upload surface: artwork, "Upload your file"
     * and a "drop or paste a file here" hint. Every tool page uses it so the
     * upload experience is identical across the site.
     */
    variant?: 'hero' | 'default';
};

export function FileDropZone({onFiles, isDragging = false, className, accept, disabled, multiple, title, actionLabel, description, hint, notes, notesExtra, media, showOr, actionIcon, variant = 'default', ...props}: Props) {
    const hero = variant === 'hero';
    const resolvedTitle = title ?? (hero ? '' : 'Drop your file here');
    const resolvedActionLabel = actionLabel ?? (hero ? 'Upload your file' : 'Choose File');
    const resolvedHint = hint ?? (hero ? 'drop or paste a file here' : undefined);
    const resolvedMedia = media ?? (hero
        ? <img src="/images/upload-file.png" alt="" width={428} height={233} className="h-28 w-auto sm:h-36"/>
        : <UploadCloud aria-hidden="true" className="text-brand-secondary" size={36}/>);
    const resolvedActionIcon = actionIcon ?? (hero ? <Upload aria-hidden="true" size={18}/> : undefined);
    const resolvedShowOr = showOr ?? !hero;
    const drop = (event: DragEvent<HTMLLabelElement>) => { event.preventDefault(); if (!disabled) onFiles(Array.from(event.dataTransfer.files)); };

    return <label onDragOver={event => event.preventDefault()} onDrop={drop} className={cn('flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed bg-white/70 p-6 text-center transition-colors hover:border-brand-secondary focus-within:outline-2 focus-within:outline-brand-secondary dark:bg-[#14151a]/90 dark:border-[#3a3f4b]', hero ? 'min-h-[24rem] w-full border-slate-300 lg:min-h-[calc(100vh-15rem)]' : 'min-h-72 border-slate-300', isDragging && 'border-brand-secondary bg-brand-soft dark:bg-brand-soft', disabled && 'cursor-not-allowed opacity-60', className)}>
        {resolvedMedia}
        {resolvedTitle && <strong className={cn('text-lg', media || hero ? 'mt-1' : 'mt-3')}>{resolvedTitle}</strong>}{description && <span className="mt-1 max-w-md text-sm text-slate-500">{description}</span>}{resolvedShowOr && <span className="mt-2 text-sm text-slate-500">or</span>}<span className={cn('inline-flex items-center gap-2 font-semibold transition-colors', hero ? 'mt-6 min-h-12 rounded-xl border border-brand-secondary bg-white px-7 text-base text-brand-secondary shadow-sm hover:bg-brand-soft dark:bg-[#1d1f25] dark:text-[#93c5fd] dark:hover:bg-[#242732]' : 'mt-3 rounded-lg bg-brand-secondary px-5 py-3 text-white hover:bg-brand-primary')}>{resolvedActionIcon}{resolvedActionLabel}</span>{resolvedHint && <span className={cn(hero ? 'mt-3 text-sm text-slate-500' : 'mt-4 text-sm text-slate-600')}>{resolvedHint}</span>}
        {hero && ((notes && notes.length > 0) || notesExtra) && <span className="mt-4 flex flex-col items-center gap-2 text-xs text-slate-500 sm:text-sm">
            {notes && notes.length > 0 && <span className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5">
                {notes.map((note, index) => {
                    const entry = typeof note === 'string' ? {content: note, icon: 'check' as const} : note;
                    const Icon = entry.icon === 'privacy' ? LockKeyhole : TickDouble04;

                    return <span key={index} className="inline-flex items-center gap-1.5">
                        <Icon aria-hidden="true" size={15} className="shrink-0 text-brand-secondary"/>
                        <span>{entry.content}</span>
                    </span>;
                })}
            </span>}
            {notesExtra && <span className="flex flex-wrap items-center justify-center">{notesExtra}</span>}
        </span>}
        <input {...props} type="file" accept={accept} disabled={disabled} multiple={multiple} className="sr-only" onChange={event => {
            const files = Array.from(event.target.files ?? []);
            event.currentTarget.value = '';
            onFiles(files);
        }}/>
    </label>;
}
