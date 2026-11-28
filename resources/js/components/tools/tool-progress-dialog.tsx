import {AlertTriangle, CheckIcon, LoaderCircleIcon, X} from 'lucide-react';
import {useEffect, useRef, type MouseEvent, type ReactNode} from 'react';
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
import {ToolResultSummary, type ToolResultFile, type ToolResultMetric} from '@/components/tools/tool-result-summary';

export type ToolProgressResult = {
    tone?: 'success' | 'warning';
    title?: string;
    summary?: string;
    filename?: string | null;
    size?: number | null;
    metrics?: ToolResultMetric[];
    files?: ToolResultFile[];
    downloadUrl?: string | null;
    downloadLabel?: string;
    downloadAllUrl?: string | null;
    downloadAllLabel?: string;
    expiresAt?: string | null;
    note?: ReactNode;
};

type Props = {
    open: boolean;
    /** Short label used while the tool is working, e.g. "Compressing PDF". */
    label: string;
    /** Three or more steps: upload, processing and ready. */
    steps?: {title: string}[];
    stage: 'idle' | 'uploading' | 'processing';
    progress: number | null;
    summary: string;
    result: ToolProgressResult | null;
    errors: string[];
    ttlMinutes: number;
    onClose: () => void;
    onDownload?: (event: MouseEvent<HTMLAnchorElement>) => void;
    /** Extra actions rendered under the success surface, such as FileWorkflowActions. */
    actions?: ReactNode;
    /** Hide the progress stepper for success-only dialogs. */
    showSteps?: boolean;
    readyTitle?: string;
    errorTitle?: string;
};

/**
 * Shared processing dialog for single-file tools. Merge and Create use the same
 * dialog for success; every tool keeps its completed result inside this modal.
 */
export function ToolProgressDialog({
    open,
    label,
    steps = [],
    stage,
    progress,
    summary,
    result,
    errors,
    ttlMinutes,
    onClose,
    onDownload,
    actions,
    showSteps = true,
    readyTitle = 'Your file is ready',
    errorTitle = 'The file could not be processed',
}: Props) {
    const dialog = useRef<HTMLDivElement>(null);
    const backButton = useRef<HTMLButtonElement>(null);
    const previousFocus = useRef<HTMLElement | null>(null);
    const processing = stage === 'uploading' || stage === 'processing';
    const ready = Boolean(result);
    const hasError = errors.length > 0 && !ready && !processing;
    const canClose = !processing;
    const uploadComplete = ready || hasError || stage === 'processing' || (progress ?? 0) >= 100;
    const processStep = Math.max(2, steps.length - 1);
    const processActive = !ready && !hasError && uploadComplete;
    const currentStep = ready ? steps.length : hasError || processActive ? processStep : 1;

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
                document.querySelector<HTMLElement>('[data-tool-result], [data-tool-upload], [data-merge-upload]')?.focus();
            }
        };
    }, [open]);

    useEffect(() => {
        if (!open) {
            return;
        }

        const focusTimer = window.setTimeout(() => {
            if (ready) {
                dialog.current?.querySelector<HTMLElement>('[data-tool-result] [data-result-primary], [data-tool-result] a[href], [data-tool-result] button:not([disabled])')?.focus();
            } else if (hasError) {
                backButton.current?.focus();
            } else {
                dialog.current?.focus();
            }
        }, 0);

        return () => window.clearTimeout(focusTimer);
    }, [hasError, open, ready]);

    useEffect(() => {
        if (!open) {
            return;
        }

        const handleKeyDown = (event: KeyboardEvent) => {
            if (!dialog.current) {
                return;
            }

            const focusWithinDialog = dialog.current.contains(document.activeElement);

            if (event.key === 'Escape' && canClose && focusWithinDialog) {
                event.preventDefault();
                onClose();

                return;
            }

            if (event.key !== 'Tab' || !focusWithinDialog) {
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

    return createPortal(<div
        className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
        onClick={() => { if (canClose) onClose(); }}
    >
        <div
            ref={dialog}
            role="dialog"
            aria-modal="true"
            aria-labelledby="tool-progress-title"
            aria-describedby="tool-progress-description"
            tabIndex={-1}
            className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border bg-white p-6 shadow-2xl outline-none"
            onClick={event => event.stopPropagation()}
        >
            {canClose && <button type="button" onClick={onClose} aria-label={ready ? 'Close result dialog' : 'Close progress dialog'} className="absolute right-3 top-3 grid size-8 place-items-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary"><X aria-hidden="true" size={17}/></button>}

            {ready && result ? <div>
                <ToolResultSummary
                    tone={result.tone}
                    title={result.title ?? readyTitle}
                    summary={result.summary ?? summary}
                    filename={result.filename}
                    size={result.size}
                    metrics={result.metrics}
                    files={result.files}
                    downloadUrl={result.downloadUrl}
                    downloadLabel={result.downloadLabel}
                    downloadAllUrl={result.downloadAllUrl}
                    downloadAllLabel={result.downloadAllLabel}
                    expiresAt={result.expiresAt}
                    ttlMinutes={ttlMinutes}
                    onDownload={onDownload}
                    actions={actions}
                    note={result.note}
                />
            </div> : <>
                <div className={canClose ? 'pr-8' : ''}>
                    <p className="text-[11px] font-bold uppercase tracking-wide text-brand-ink">{hasError ? 'Needs attention' : label}</p>
                    <h2 id="tool-progress-title" className="mt-1 text-xl font-bold tracking-tight text-brand-heading">{hasError ? errorTitle : label}</h2>
                    <p id="tool-progress-description" className="mt-1 text-sm leading-6 text-slate-500">{summary}</p>
                </div>

                {showSteps && steps.length > 0 && <Stepper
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
                        {steps.map((step, index) => {
                            const stepNumber = index + 1;
                            const isProcessStep = stepNumber === processStep;
                            const completed = ready || (isProcessStep ? false : stepNumber < processStep && uploadComplete);
                            const loading = !ready && !hasError && ((stepNumber === 1 && stage === 'uploading' && !uploadComplete) || (isProcessStep && processActive));

                            return <StepperItem key={`${step.title}-${stepNumber}`} step={stepNumber} completed={completed} loading={loading} className="w-full items-start justify-start">
                                <StepperTrigger className="w-full items-start gap-3 rounded-lg p-2 text-left" disabled={stepNumber > currentStep}>
                                    <StepperIndicator className={`size-7 text-xs ${hasError && stepNumber === currentStep ? 'data-[state=active]:bg-red-600 data-[state=active]:text-white' : 'data-[state=completed]:bg-emerald-600 data-[state=completed]:text-white'}`}>
                                        {stepNumber}
                                    </StepperIndicator>
                                    <span className="min-w-0 pt-0.5">
                                        <StepperTitle className="text-sm font-semibold text-slate-800">{step.title}</StepperTitle>
                                    </span>
                                </StepperTrigger>
                                {index < steps.length - 1 && <StepperSeparator className="ml-5 h-4 w-0.5 group-data-[state=completed]/step:bg-emerald-600"/>}
                            </StepperItem>;
                        })}
                    </StepperNav>

                    <StepperPanel className="mt-3 rounded-lg border bg-slate-50/70 p-3 text-sm text-slate-600">
                        <StepperContent value={1}>
                            {uploadComplete ? <p>Upload complete. Preparing the file…</p> : <div aria-live="polite">
                                <div className="mb-1 flex justify-between text-xs font-medium text-slate-500"><span>Uploading</span><span>{progress !== null ? `${Math.round(progress)}%` : 'Starting…'}</span></div>
                                <progress className="h-2 w-full" max="100" value={progress ?? 0}>Uploading</progress>
                            </div>}
                        </StepperContent>
                        {steps.slice(1, -1).map((step, index) => {
                            const value = index + 2;
                            const active = value === processStep;

                            return <StepperContent key={`${step.title}-content`} value={value}>
                                {hasError && active ? <p className="text-red-700">The file could not be processed.</p> : ready ? <p>{step.title} complete.</p> : <p role="status" className="flex items-center gap-2 font-medium text-slate-600"><LoaderCircleIcon aria-hidden="true" size={15} className="animate-spin text-brand-secondary"/>{step.title}…</p>}
                            </StepperContent>;
                        })}
                        <StepperContent value={steps.length}>
                            <p>All steps complete. Your file is ready.</p>
                        </StepperContent>
                    </StepperPanel>
                </Stepper>}

                {!ready && !hasError && <p className="mt-3 text-center text-xs text-slate-400">Keep this window open while the file finishes processing.</p>}

                {hasError && <div role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                    <p className="font-semibold">{errorTitle}.</p>
                    <ul className="mt-1 list-disc space-y-1 pl-5">{errors.map(error => <li key={error}>{error}</li>)}</ul>
                </div>}

                {hasError && <button ref={backButton} type="button" onClick={onClose} className="mt-4 inline-flex min-h-11 w-full items-center justify-center rounded-lg border bg-white px-5 font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary">Back to the file</button>}
            </>}
        </div>
    </div>, document.body);
}
