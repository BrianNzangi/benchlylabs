import {AlertTriangle, CheckIcon, LoaderCircleIcon} from '@/components/icons';
import {useEffect, useRef, type MouseEvent, type ReactNode} from 'react';
import {
    Stepper,
    StepperContent,
    StepperIndicator,
    StepperItem,
    StepperNav,
    StepperPanel,
    StepperSeparator,
    StepperTrigger,
} from '@/components/reui/stepper';
import {ToolResultWorkspace, type ToolResultFile, type ToolResultMetric} from '@/components/tools/tool-result-workspace';
import {Progress, ProgressLabel, ProgressValue} from '@/components/ui/progress';
import {cn} from '@/lib/utils';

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
    originalSize?: number | null;
    resultSize?: number | null;
    savedBytes?: number | null;
    savedPercent?: number | null;
    note?: ReactNode;
};

type Props = {
    open: boolean;
    /** Tool registry id used to record feedback, e.g. "compress-pdf". */
    toolId: string;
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
    /** Hide the progress stepper for success-only panels. */
    showSteps?: boolean;
    readyTitle?: string;
    errorTitle?: string;
};

/**
 * Inline processing and result panel. It replaces the upload/settings stage in
 * the workbench column instead of opening a modal, so the surrounding page and
 * its advertisement placements stay visible and scrollable during processing.
 */
export function ToolProgressPanel({
    open,
    toolId,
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
    const panel = useRef<HTMLElement>(null);
    const backButton = useRef<HTMLButtonElement>(null);
    const processing = stage === 'uploading' || stage === 'processing';
    const ready = Boolean(result);
    const hasError = errors.length > 0 && !ready && !processing;
    const uploadComplete = ready || hasError || stage === 'processing' || (progress ?? 0) >= 100;
    const processStep = Math.max(2, steps.length - 1);
    const processActive = !ready && !hasError && uploadComplete;
    const currentStep = ready ? steps.length : hasError || processActive ? processStep : 1;

    useEffect(() => {
        if (!open) {
            return;
        }

        panel.current?.scrollIntoView({behavior: 'smooth', block: 'center'});
    }, [open]);

    useEffect(() => {
        if (!open) {
            return;
        }

        if (ready) {
            const heading = panel.current?.querySelector<HTMLElement>('[data-tool-result] [data-result-heading]');
            heading?.focus();
        } else if (hasError) {
            backButton.current?.focus();
        }
    }, [hasError, open, ready]);

    if (!open) {
        return null;
    }

    return <section ref={panel} data-tool-progress aria-live="polite" className={cn('mx-auto w-full', ready ? 'max-w-5xl' : 'max-w-2xl rounded-xl border bg-white p-5 sm:p-6')}>
        {ready && result ? <ToolResultWorkspace
            toolId={toolId}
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
            originalSize={result.originalSize}
            resultSize={result.resultSize}
            savedBytes={result.savedBytes}
            savedPercent={result.savedPercent}
            ttlMinutes={ttlMinutes}
            onDownload={onDownload}
            actions={actions}
            note={result.note}
        /> : <>
            <p className="text-[11px] font-bold uppercase tracking-wide text-brand-ink">{hasError ? 'Needs attention' : label}</p>
            <h2 className="mt-1 text-xl font-bold tracking-tight text-brand-heading">{hasError ? errorTitle : label}</h2>
            <p className="mt-1 text-sm leading-6 text-slate-500">{summary}</p>

            {showSteps && steps.length > 0 && <Stepper
                className="mt-5"
                value={currentStep}
                indicators={{
                    completed: <CheckIcon aria-hidden="true" className="size-3.5"/>,
                    loading: <LoaderCircleIcon aria-hidden="true" className="size-3.5 animate-spin"/>,
                    active: hasError ? <AlertTriangle aria-hidden="true" className="size-3.5"/> : undefined,
                }}
            >
                <StepperNav className="mb-4">
                    {steps.map((step, index) => {
                        const stepNumber = index + 1;
                        const isProcessStep = stepNumber === processStep;
                        const completed = ready || (isProcessStep ? false : stepNumber < processStep && uploadComplete);
                        const loading = !ready && !hasError && ((stepNumber === 1 && stage === 'uploading' && !uploadComplete) || (isProcessStep && processActive));

                        return <StepperItem key={`${step.title}-${stepNumber}`} step={stepNumber} completed={completed} loading={loading}>
                            <StepperTrigger aria-label={step.title} disabled={stepNumber > currentStep} className="rounded-full">
                                <StepperIndicator className={cn(
                                    'size-5 border-2',
                                    'data-[state=active]:border-brand-secondary data-[state=active]:bg-brand-secondary data-[state=active]:text-white',
                                    'data-[state=completed]:border-emerald-600 data-[state=completed]:bg-emerald-600 data-[state=completed]:text-white',
                                    'data-[state=inactive]:border-slate-300 data-[state=inactive]:bg-white',
                                    hasError && stepNumber === currentStep && 'data-[state=active]:border-red-600 data-[state=active]:bg-red-600',
                                )}>
                                    <span className="hidden size-1.5 rounded-full bg-white group-data-[state=active]/step:block"/>
                                </StepperIndicator>
                            </StepperTrigger>
                            {index < steps.length - 1 && <StepperSeparator className="bg-slate-200 group-data-[state=completed]/step:bg-emerald-600"/>}
                        </StepperItem>;
                    })}
                </StepperNav>

                <StepperPanel className="rounded-lg border bg-slate-50/70 p-3 text-sm text-slate-600">
                    <StepperContent value={1}>
                        {uploadComplete ? <p>Upload complete. Preparing the file…</p> : <Progress value={progress ?? 0} className="w-full">
                            <ProgressLabel>Upload progress</ProgressLabel>
                            <ProgressValue/>
                        </Progress>}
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

            {!ready && !hasError && <p className="mt-3 text-center text-xs text-slate-400">Keep this page open while the file finishes processing.</p>}

            {hasError && <div role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                <p className="font-semibold">{errorTitle}.</p>
                <ul className="mt-1 list-disc space-y-1 pl-5">{errors.map(error => <li key={error}>{error}</li>)}</ul>
            </div>}

            {hasError && <button ref={backButton} type="button" onClick={onClose} className="mt-4 inline-flex min-h-11 w-full items-center justify-center rounded-lg border bg-white px-5 font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary">Back to the file</button>}
        </>}
    </section>;
}
