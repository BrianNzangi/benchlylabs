import {Link, router} from '@inertiajs/react';
import {AlertTriangle, ArrowRight, CheckCircle2, ChevronDown, ChevronUp, FileImage, FilePlus2, FileText, FileType2, LoaderCircle, Trash2, Upload, type IconComponent} from '@/components/icons';
import {useEffect, useMemo, useRef, useState} from 'react';
import {ToolIconTile} from '@/components/tools/tool-icon';
import {track} from '@/lib/analytics';
import {actionDescription, planInitialActions} from '@/lib/file-action-presentation';
import {detectSupportedFile, fileSizeBucket, setFileHandoff, type FileAction, type FileActionManifest, type FileRecommendation} from '@/lib/file-router';
import {formatFileSize} from '@/lib/format-file-size';
import {cn} from '@/lib/utils';
import {FileDropZone} from './file-drop-zone';
import {FileToolWorkspace} from './tool-workspace';

type FormatSummary = {document: string; noun: string; Icon: IconComponent};

const formatSummaries: Record<string, FormatSummary> = {
    pdf: {document: 'PDF document', noun: 'PDF', Icon: FileText},
    jpg: {document: 'JPG image', noun: 'JPG image', Icon: FileImage},
    docx: {document: 'Word document', noun: 'Word document', Icon: FileType2},
};

const actionKey = (action: FileAction) => `${action.toolId}:${action.outputFormat ?? 'default'}`;
const actionGridClass = 'grid grid-cols-2 gap-2.5 lg:grid-cols-3';

function formatSummaryFor(format?: string | null): FormatSummary | undefined {
    return format ? formatSummaries[format] : undefined;
}

function FileSummary({file, recommendation, checking, onChoose, onRemove}: {file: File; recommendation: FileRecommendation | null; checking: boolean; onChoose: (files: File[]) => void; onRemove: () => void}) {
    const format = formatSummaryFor(recommendation?.sourceFormat);
    const FileIcon = format?.Icon ?? FileText;
    const statusMeta = checking
        ? {heading: 'Checking your file', label: 'Checking', className: 'bg-brand-soft text-brand-ink ring-brand-secondary/20', Icon: LoaderCircle}
        : format
            ? {heading: 'Your file is ready', label: 'Ready', className: 'bg-emerald-50 text-emerald-700 ring-emerald-200', Icon: CheckCircle2}
            : {heading: 'We could not use this file', label: 'Needs attention', className: 'bg-red-50 text-red-700 ring-red-200', Icon: AlertTriangle};
    const StatusIcon = statusMeta.Icon;

    return <section aria-busy={checking} className="rounded-xl border bg-white p-4 sm:p-5">
        <p role="status" aria-live="polite" className="sr-only">{checking ? 'Checking your file.' : format ? 'Your file is ready.' : ''}</p>
        <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-semibold text-brand-strong">{statusMeta.heading}</p>
            <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset', statusMeta.className)}>
                <StatusIcon aria-hidden="true" size={13} className={checking ? 'animate-spin' : undefined}/>{statusMeta.label}
            </span>
        </div>
        <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center">
            <span className="grid size-12 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand-ink"><FileIcon aria-hidden="true" size={24}/></span>
            <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-brand-strong" title={file.name}>{file.name}</p>
                <p className="mt-1 text-sm text-slate-500">{format?.document ?? (checking ? 'Checking file type' : 'File')} · {formatFileSize(file.size)}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border bg-white px-3 text-sm font-semibold text-brand-ink transition-colors hover:bg-brand-soft focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-brand-secondary">
                    <FilePlus2 aria-hidden="true" size={16}/>Replace file
                    <input type="file" accept=".pdf,.jpg,.jpeg,.docx" className="sr-only" onChange={event => {
                        const files = Array.from(event.target.files ?? []);
                        event.currentTarget.value = '';
                        onChoose(files);
                    }}/>
                </label>
                <button type="button" onClick={onRemove} aria-label="Remove file" className="inline-flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600">
                    <Trash2 aria-hidden="true" size={16}/>Remove file
                </button>
            </div>
        </div>
    </section>;
}

function ActionCard({action, selected, onSelect}: {action: FileAction; selected: boolean; onSelect: (action: FileAction) => void}) {
    return <button type="button" aria-pressed={selected} onClick={() => onSelect(action)} className={cn('flex h-full w-full items-start gap-2.5 rounded-lg border p-2.5 text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary', selected ? 'border-brand-secondary bg-brand-soft ring-1 ring-brand-secondary' : 'bg-white hover:border-slate-300 hover:bg-slate-50')}>
        <ToolIconTile icon={action.icon} iconUrl={action.iconUrl} background={action.iconBackground} size={17} className={cn('size-8 rounded-lg', selected && 'ring-2 ring-brand-secondary ring-offset-1')}/>
        <span className="min-w-0 flex-1">
            <span className="flex items-start justify-between gap-1.5">
                <span className="text-sm font-semibold leading-5 text-brand-strong">{action.label}</span>
                {selected && <CheckCircle2 aria-hidden="true" className="mt-0.5 shrink-0 text-brand-ink" size={15}/>}
            </span>
            <span className="mt-0.5 block text-xs leading-4 text-slate-500">{actionDescription(action)}</span>
            {selected && <span className="sr-only">Selected</span>}
        </span>
    </button>;
}

function ActionDiscovery({groups, visibleActions, total, hasMore, expanded, onToggleExpanded, selectedActionKey, onSelect, formatNoun, selectedAction, handingOff, onContinue}: {groups: FileRecommendation['groups']; visibleActions: FileAction[]; total: number; hasMore: boolean; expanded: boolean; onToggleExpanded: () => void; selectedActionKey: string; onSelect: (action: FileAction) => void; formatNoun: string; selectedAction: FileAction | null; handingOff: boolean; onContinue: () => void}) {
    const card = (action: FileAction) => <ActionCard key={actionKey(action)} action={action} selected={actionKey(action) === selectedActionKey} onSelect={onSelect}/>;

    return <section aria-labelledby="universal-action-heading" className="rounded-xl border bg-white p-4 sm:p-5">
        <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-3">
            <h3 id="universal-action-heading" className="text-base font-bold text-brand-heading">What would you like to do with your {formatNoun}?</h3>
            <p className="text-sm text-slate-600">Choose an action to continue.</p>
        </div>
        <div id="universal-action-catalogue" className="mt-3">
            {total === 0
                ? <p className="rounded-lg bg-slate-50 p-4 text-sm text-slate-600">No compatible actions are available for this file yet.</p>
                : expanded
                    ? <div className="space-y-3">{groups.map(group => <div key={group.key}>
                        <h4 className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">{group.label}</h4>
                        <div className={cn(actionGridClass, 'mt-1.5')}>{group.actions.map(card)}</div>
                    </div>)}</div>
                    : <div className={actionGridClass}>{visibleActions.map(card)}</div>}
        </div>
        {hasMore && <button type="button" onClick={onToggleExpanded} aria-expanded={expanded} aria-controls="universal-action-catalogue" className="mt-3 inline-flex min-h-9 w-full items-center justify-center gap-2 rounded-lg border bg-white px-4 text-sm font-semibold text-brand-ink transition-colors hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary">
            {expanded ? <>Show fewer actions <ChevronUp aria-hidden="true" size={16}/></> : <>View all compatible actions ({total}) <ChevronDown aria-hidden="true" size={16}/></>}
        </button>}
        <div className="mt-3 flex flex-col gap-2.5 border-t pt-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-slate-600 sm:text-sm">{selectedAction
                ? <span className="inline-flex items-center gap-1.5"><CheckCircle2 aria-hidden="true" size={15} className="shrink-0 text-emerald-600"/><span><strong className="font-semibold text-brand-strong">{selectedAction.label}</strong> selected</span></span>
                : 'Select an action to continue.'}</p>
            <button type="button" onClick={onContinue} disabled={!selectedAction || handingOff} className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg bg-brand-secondary px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-600 sm:w-auto">
                {selectedAction ? `Continue to ${selectedAction.label}` : 'Continue'}
                <ArrowRight aria-hidden="true" size={16}/>
            </button>
        </div>
    </section>;
}

export function UniversalFileWorkspace({manifest}: {manifest: FileActionManifest}) {
    const [file, setFile] = useState<File | null>(null);
    const [recommendation, setRecommendation] = useState<FileRecommendation | null>(null);
    const [selectedActionKey, setSelectedActionKey] = useState('');
    const [error, setError] = useState('');
    const [checking, setChecking] = useState(false);
    const [expanded, setExpanded] = useState(false);
    const [handingOff, setHandingOff] = useState(false);
    const detectionGeneration = useRef(0);
    const handoffStarted = useRef(false);

    const actions = useMemo(() => recommendation?.groups.flatMap(group => group.actions) ?? [], [recommendation]);
    const selectedAction = actions.find(action => actionKey(action) === selectedActionKey) ?? null;
    const initialActions = useMemo(() => planInitialActions<FileAction>(recommendation?.groups ?? []), [recommendation]);
    const formatNoun = formatSummaryFor(recommendation?.sourceFormat)?.noun ?? 'file';

    const choose = async (files: File[]) => {
        if (files.length === 0) { return; }
        if (files.length > 1) { setError('Choose one file at a time to get started.'); return; }

        const selected = files[0];
        const generation = ++detectionGeneration.current;
        handoffStarted.current = false;
        setFile(selected);
        setRecommendation(null);
        setSelectedActionKey('');
        setError('');
        setExpanded(false);
        setHandingOff(false);
        setChecking(true);

        let detected;
        try {
            detected = await detectSupportedFile(selected);
        } catch {
            if (generation !== detectionGeneration.current) { return; }
            setChecking(false);
            setError("We couldn't read this file. Try another copy.");
            track('universal_file_unsupported', {error_category: 'unidentified', size_bucket: fileSizeBucket(selected.size)});
            return;
        }

        if (generation !== detectionGeneration.current) { return; }
        setChecking(false);

        if (!detected.format || !manifest[detected.format]) {
            setError(detected.error ?? "We don't have a tool for this file type yet.");
            track('universal_file_unsupported', {error_category: detected.error ? 'unidentified' : 'unsupported', size_bucket: fileSizeBucket(selected.size)});
            return;
        }

        const resolved = manifest[detected.format];
        setRecommendation(resolved);
        setSelectedActionKey('');
        track('universal_file_detected', {file_type: detected.format, file_category: detected.category ?? 'unknown', size_bucket: fileSizeBucket(selected.size)});
    };

    useEffect(() => {
        if (file) { return; }

        const paste = (event: ClipboardEvent) => {
            if (event.defaultPrevented) { return; }
            const target = event.target;
            if (target instanceof HTMLElement && target.closest('input, textarea, select, [contenteditable="true"]')) { return; }
            const files = Array.from(event.clipboardData?.files ?? []);
            if (files.length === 0) { return; }
            event.preventDefault();
            void choose(files);
        };

        window.addEventListener('paste', paste);

        return () => window.removeEventListener('paste', paste);
    }, [file, manifest]);

    const reset = () => {
        detectionGeneration.current += 1;
        handoffStarted.current = false;
        setFile(null);
        setRecommendation(null);
        setSelectedActionKey('');
        setError('');
        setChecking(false);
        setExpanded(false);
        setHandingOff(false);
        track('universal_file_removed', {});
    };

    const selectAction = (action: FileAction) => {
        const key = actionKey(action);
        if (key === selectedActionKey) { return; }

        setSelectedActionKey(key);
        track('universal_action_selected', {file_type: recommendation?.sourceFormat ?? 'unknown', operation: action.operation, tool_slug: action.toolId, output_format: action.outputFormat ?? 'same'});
    };

    const go = () => {
        if (!file || !recommendation || !selectedAction || handoffStarted.current) { return; }

        handoffStarted.current = true;
        setHandingOff(true);
        setFileHandoff({file, sourceFormat: recommendation.sourceFormat, action: selectedAction, origin: 'homepage'});
        track('universal_handoff_started', {file_type: recommendation.sourceFormat, operation: selectedAction.operation, output_format: selectedAction.outputFormat ?? 'same', tool_slug: selectedAction.toolId, processing: selectedAction.processing});
        router.visit(selectedAction.route);
    };

    return <FileToolWorkspace state={error ? 'validation-error' : recommendation ? 'success' : 'configured'} className="overflow-visible rounded-none border-0 bg-transparent p-0 shadow-none sm:p-0">
        {!file
            ? <div className="space-y-3">
                <FileDropZone className="border-brand-secondary" media={<img src="/images/upload-file.png" alt="" width={428} height={233} className="h-20 w-auto sm:h-24"/>} onFiles={choose} accept=".pdf,.jpg,.jpeg,.docx" title="" actionLabel="Upload your file" actionIcon={<Upload aria-hidden="true" size={17}/>} hint="drop or paste a file here" showOr={false} aria-label="Upload a PDF, JPG, or Word file"/>
                {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-500">{error}</p>}
                <p className="text-center text-sm text-slate-600">Looking for something specific? <Link href="/workspace" className="font-semibold text-brand-ink underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary">Browse all tools</Link></p>
            </div>
            : <div className="mx-auto max-w-4xl space-y-4">
                <FileSummary file={file} recommendation={recommendation} checking={checking} onChoose={choose} onRemove={reset}/>
                {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-500">{error}</p>}
                {recommendation && <ActionDiscovery groups={recommendation.groups} visibleActions={initialActions.visible} total={initialActions.total} hasMore={initialActions.hasMore} expanded={expanded} onToggleExpanded={() => setExpanded(value => !value)} selectedActionKey={selectedActionKey} onSelect={selectAction} formatNoun={formatNoun} selectedAction={selectedAction} handingOff={handingOff} onContinue={go}/>}
            </div>}
    </FileToolWorkspace>;
}
