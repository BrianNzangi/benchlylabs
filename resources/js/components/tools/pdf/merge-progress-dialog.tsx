import {AlertTriangle, CheckIcon, Download, LoaderCircleIcon, LockKeyhole, X} from 'lucide-react';
import {useEffect, useRef, type MouseEvent} from 'react';
import {createPortal} from 'react-dom';
import {
    Stepper,
    StepperContent,
    StepperIndicator,
    StepperItem,
    StepperNav,
    StepperPanel,
    StepperSeparator,
    StepperTitle,
    StepperTrigger,
} from '@/components/reui/stepper';
import {formatFileSize} from '@/lib/format-file-size';
import type {MergeResult} from '@/types';

type Props = {
    open: boolean;
    stage: 'idle' | 'uploading' | 'merging';
    progress: number | null;
    fileCount: number;
    totalSize: number;
    result: MergeResult | null;
    errors: string[];
    ttlMinutes: number;
    onClose: () => void;
    onDownload: (event: MouseEvent<HTMLAnchorElement>) => void;
};

/** @deprecated Merge PDF now renders its completed result through ToolProgressDialog. */
export function MergeProgressDialog({open, stage, progress, fileCount, totalSize, result, errors, ttlMinutes, onClose, onDownload}: Props) {
    const dialog = useRef<HTMLDivElement>(null);
    const downloadButton = useRef<HTMLAnchorElement>(null);
    const backButton = useRef<HTMLButtonElement>(null);
    const previousFocus = useRef<HTMLElement | null>(null);
    const processing = stage === 'uploading' || stage === 'merging';
    const hasError = errors.length > 0 && !result && !processing;
    const canClose = !processing;
    const uploadComplete = Boolean(result) || hasError || stage === 'merging' || (progress ?? 0) >= 100;
    const mergeActive = !result && !hasError && uploadComplete;
    const ready = Boolean(result);
    const currentStep = ready ? 3 : (mergeActive || hasError) ? 2 : 1;

    useEffect(() => {
        if (!open) {
            return;
        }

        previousFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        return () => {
            document.body.style.overflow = previousOverflow;

            const target = previousFocus.current;
            if (target?.isConnected) {
                target.focus();
            } else {
                document.querySelector<HTMLElement>('[data-merge-result], [data-merge-upload]')?.focus();
            }
        };
    }, [open]);

    useEffect(() => {
        if (!open) {
            return;
        }

        const focusTimer = window.setTimeout(() => {
            if (result) {
                downloadButton.current?.focus();
            } else if (hasError) {
                backButton.current?.focus();
            } else {
                dialog.current?.focus();
            }
        }, 0);

        return () => window.clearTimeout(focusTimer);
    }, [hasError, open, result]);

    useEffect(() => {
        if (!open) {
            return;
        }

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape' && canClose) {
                event.preventDefault();
                onClose();

                return;
            }

            if (event.key !== 'Tab' || !dialog.current) {
                return;
            }

            const focusable = Array.from(dialog.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')).filter(element => element.offsetParent !== null);
            if (focusable.length === 0) {
                event.preventDefault();
                dialog.current.focus();

                return;
            }

            const first = focusable[0];
            const last = focusable[focusable.length - 1];
            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        };

        document.addEventListener('keydown', handleKeyDown);

        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [canClose, onClose, open]);

    if (!open || typeof document === 'undefined') {
        return null;
    }

    const steps = [
        {step: 1, title: 'Uploading PDFs', completed: uploadComplete, loading: currentStep === 1 && !uploadComplete},
        {step: 2, title: 'Merging and verifying', completed: ready, loading: mergeActive},
        {step: 3, title: 'Ready to download', completed: ready, loading: false},
    ];

    return createPortal(<div
        className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
        onClick={() => { if (canClose) onClose(); }}
    >
        <div
            ref={dialog}
            role="dialog"
            aria-modal="true"
            aria-labelledby="merge-progress-title"
            aria-describedby="merge-progress-description"
            tabIndex={-1}
            className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border bg-white p-6 shadow-2xl outline-none"
            onClick={event => event.stopPropagation()}
        >
            {canClose && <button type="button" onClick={onClose} aria-label="Close merge progress" className="absolute right-3 top-3 grid size-8 place-items-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary"><X aria-hidden="true" size={17}/></button>}

            <div className={canClose ? 'pr-8' : ''}>
                <p className="text-[11px] font-bold uppercase tracking-wide text-brand-ink">{ready ? 'Complete' : hasError ? 'Needs attention' : 'Merging PDFs'}</p>
                <h2 id="merge-progress-title" className="mt-1 text-xl font-bold tracking-tight text-brand-heading">{ready ? 'Your merged PDF is ready' : hasError ? 'The PDFs were not merged' : 'Preparing your merged PDF'}</h2>
                <p id="merge-progress-description" className="mt-1 text-sm leading-6 text-slate-500">{fileCount} {fileCount === 1 ? 'PDF' : 'PDFs'} · {formatFileSize(totalSize)}</p>
            </div>

            <Stepper
                className="mt-5"
                value={currentStep}
                orientation="vertical"
                indicators={{
                    completed: <CheckIcon aria-hidden="true" className="size-3.5"/>,
                    loading: <LoaderCircleIcon aria-hidden="true" className="size-3.5 animate-spin"/>,
                    active: hasError ? <AlertTriangle aria-hidden="true" className="size-3.5"/> : undefined,
                }}
            >
                <StepperNav className="w-full gap-1">
                    {steps.map((step, index) => <StepperItem key={step.step} step={step.step} completed={step.completed} loading={step.loading} className="w-full items-start justify-start">
                        <StepperTrigger className="w-full items-start gap-3 rounded-lg p-2 text-left" disabled={step.step > currentStep}>
                            <StepperIndicator className={`size-7 text-xs ${hasError && currentStep === 2 ? 'data-[state=active]:bg-red-600 data-[state=active]:text-white' : 'data-[state=completed]:bg-emerald-600 data-[state=completed]:text-white'}`}>
                                {step.step}
                            </StepperIndicator>
                            <span className="min-w-0 pt-0.5">
                                <StepperTitle className="text-sm font-semibold text-slate-800">{step.title}</StepperTitle>
                            </span>
                        </StepperTrigger>
                        {index < steps.length - 1 && <StepperSeparator className="ml-5 h-4 w-0.5 group-data-[state=completed]/step:bg-emerald-600"/>}
                    </StepperItem>)}
                </StepperNav>

                <StepperPanel className="mt-3 rounded-lg border bg-slate-50/70 p-3 text-sm text-slate-600">
                    <StepperContent value={1}>
                        {uploadComplete ? <p>Upload complete. Preparing the merge…</p> : <div aria-live="polite">
                            <div className="mb-1 flex justify-between text-xs font-medium text-slate-500"><span>Uploading</span><span>{progress !== null ? `${Math.round(progress)}%` : 'Starting…'}</span></div>
                            <progress className="h-2 w-full" max="100" value={progress ?? 0}>Uploading</progress>
                        </div>}
                    </StepperContent>
                    <StepperContent value={2}>
                        {hasError ? <p className="text-red-700">The merge could not be completed.</p> : ready ? <p>Pages merged and result verified.</p> : <p role="status" className="flex items-center gap-2 font-medium text-slate-600"><LoaderCircleIcon aria-hidden="true" size={15} className="animate-spin text-brand-secondary"/>Combining pages and verifying the result…</p>}
                    </StepperContent>
                    <StepperContent value={3}>
                        <p>All steps complete. Your file is ready below.</p>
                    </StepperContent>
                </StepperPanel>
            </Stepper>

            {!ready && !hasError && <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-xs text-slate-400"><LockKeyhole aria-hidden="true" size={13}/>Keep this window open while the merge finishes.</p>}

            {hasError && <div role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                <p className="font-semibold">The PDFs were not merged.</p>
                <ul className="mt-1 list-disc space-y-1 pl-5">{errors.map(error => <li key={error}>{error}</li>)}</ul>
            </div>}

            {ready && result && <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                <dl className="grid grid-cols-2 gap-3 text-sm">
                    <div><dt className="text-slate-500">File</dt><dd className="truncate font-semibold" title={result.filename}>{result.filename}</dd></div>
                    <div><dt className="text-slate-500">Pages</dt><dd className="font-semibold">{result.pageCount}</dd></div>
                    <div><dt className="text-slate-500">Size</dt><dd className="font-semibold">{formatFileSize(result.fileSize)}</dd></div>
                    <div><dt className="text-slate-500">Expires</dt><dd className="font-semibold">{new Date(result.expiresAt).toLocaleString()}</dd></div>
                </dl>
                <p className="mt-3 text-xs leading-5 text-slate-500">Private link · files are deleted after {ttlMinutes} minutes.</p>
                <a ref={downloadButton} href={result.downloadUrl} onClick={onDownload} className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-secondary px-5 font-semibold text-white transition-colors hover:bg-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary"><Download aria-hidden="true" size={17}/>Download merged PDF</a>
            </div>}

            {hasError && <button ref={backButton} type="button" onClick={onClose} className="mt-4 inline-flex min-h-11 w-full items-center justify-center rounded-lg border bg-white px-5 font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary">Back to files</button>}
        </div>
    </div>, document.body);
}
