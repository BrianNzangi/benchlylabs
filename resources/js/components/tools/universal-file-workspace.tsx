import {router} from '@inertiajs/react';
import {ArrowRight, FilePlus2, X} from 'lucide-react';
import {useMemo, useState} from 'react';
import {track} from '@/lib/analytics';
import {detectSupportedFile, fileSizeBucket, setFileHandoff, type FileAction, type FileActionManifest, type FileRecommendation} from '@/lib/file-router';
import {formatFileSize} from '@/lib/format-file-size';
import {FileDropZone} from './file-drop-zone';
import {FileToolWorkspace} from './tool-workspace';
import {Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue} from '@/components/ui/select';

export function UniversalFileWorkspace({manifest}: {manifest: FileActionManifest}) {
    const [file, setFile] = useState<File | null>(null);
    const [recommendation, setRecommendation] = useState<FileRecommendation | null>(null);
    const [selectedActionKey, setSelectedActionKey] = useState('');
    const [error, setError] = useState('');
    const [checking, setChecking] = useState(false);
    const actions = useMemo(() => recommendation?.groups.flatMap(group => group.actions) ?? [], [recommendation]);
    const actionKey = (action: FileAction) => `${action.toolId}:${action.outputFormat ?? 'default'}`;
    const selectedAction = actions.find(action => actionKey(action) === selectedActionKey) ?? actions[0];

    const choose = async (files: File[]) => {
        if (files.length !== 1) { setError('Choose one file to get started.'); return; }
        const selected = files[0];
        setFile(selected); setRecommendation(null); setSelectedActionKey(''); setError(''); setChecking(true);
        const detected = await detectSupportedFile(selected);
        setChecking(false);
        if (!detected.format || !manifest[detected.format]) {
            setError(detected.error ?? "We don't have a tool for this file type yet.");
            track('universal_file_unsupported', {error_category: detected.error ? 'unidentified' : 'unsupported', size_bucket: fileSizeBucket(selected.size)});
            return;
        }
        const resolved = manifest[detected.format];
        setRecommendation(resolved);
        setSelectedActionKey(actionKey(resolved.groups[0].actions[0]));
        track('universal_file_detected', {file_type: detected.format, file_category: detected.category ?? 'unknown', size_bucket: fileSizeBucket(selected.size)});
    };

    const reset = () => { setFile(null); setRecommendation(null); setSelectedActionKey(''); setError(''); track('universal_file_removed', {}); };
    const go = () => {
        if (!file || !recommendation || !selectedAction) return;
        setFileHandoff({file, sourceFormat: recommendation.sourceFormat, action: selectedAction, origin: 'homepage'});
        track('universal_handoff_started', {file_type: recommendation.sourceFormat, operation: selectedAction.operation, output_format: selectedAction.outputFormat ?? 'same', tool_slug: selectedAction.toolId, processing: selectedAction.processing});
        router.visit(selectedAction.route);
    };

    return <FileToolWorkspace state={error ? 'validation-error' : recommendation ? 'success' : checking || file ? 'configured' : 'idle'} className="overflow-visible rounded-none border-0 bg-transparent p-0 shadow-none sm:p-0">
        {!file ? <FileDropZone onFiles={choose} accept=".pdf,.jpg,.jpeg,.docx" title="Drop your PDF, JPG, or DOCX here" actionLabel="Choose file" aria-label="Choose a PDF, JPG, or Word file"/> : <div className="mx-auto max-w-4xl overflow-hidden rounded-xl border bg-white">
            <div className="flex items-center border-b bg-slate-50">
                <label className="inline-flex min-h-12 cursor-pointer items-center gap-2 border-r px-4 text-sm font-semibold text-brand-ink hover:bg-brand-soft"><FilePlus2 size={17}/>Replace file<input type="file" className="sr-only" accept=".pdf,.jpg,.jpeg,.docx" onChange={event => choose(Array.from(event.target.files ?? []))}/></label>
            </div>
            <div className="grid items-center gap-4 px-4 py-5 sm:grid-cols-[minmax(0,1fr)_minmax(220px,auto)_auto] sm:px-6">
                <div className="min-w-0"><p className="truncate font-semibold text-slate-900">{file.name}</p><p className="mt-1 text-sm text-slate-500">{recommendation?.sourceFormat.toUpperCase() ?? 'Checking'} · {formatFileSize(file.size)}</p></div>
                {recommendation && <div className="flex items-center gap-2"><span id="universal-action-label" className="text-sm font-medium text-slate-500">Action</span><Select value={selectedActionKey} onValueChange={setSelectedActionKey}><SelectTrigger aria-labelledby="universal-action-label" className="min-w-56 flex-1"><SelectValue placeholder="Choose an action"/></SelectTrigger><SelectContent>{recommendation.groups.map(group => <SelectGroup key={group.key}><SelectLabel>{group.label}</SelectLabel>{group.actions.map(action => <SelectItem key={actionKey(action)} value={actionKey(action)}>{action.label}</SelectItem>)}</SelectGroup>)}</SelectContent></Select></div>}
                <button type="button" onClick={reset} className="inline-flex size-11 items-center justify-center rounded-lg border text-slate-500 hover:bg-slate-50" aria-label="Remove file"><X size={19}/></button>
            </div>
            {checking && <p role="status" aria-live="polite" className="px-6 pb-5 text-sm text-slate-600">Checking file…</p>}
            {error && <div role="alert" className="mx-4 mb-4 rounded-lg border border-red-200 bg-red-50 p-4 text-red-800 sm:mx-6"><p>{error}</p><button type="button" onClick={reset} className="mt-3 rounded-lg border bg-white px-4 py-2 font-semibold">Choose another file</button></div>}
            {recommendation && <div className="flex flex-col gap-3 border-t bg-slate-100 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6"><p className="text-sm text-slate-600">1 file ready · {recommendation.groups.reduce((total, group) => total + group.actions.length, 0)} compatible actions</p><button type="button" onClick={go} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-brand-secondary px-6 font-semibold text-white hover:bg-brand-primary focus:outline-2 focus:outline-offset-2 focus:outline-brand-secondary">Continue <ArrowRight size={18}/></button></div>}
        </div>}
        <p className="px-4 pt-3 text-center text-xs text-slate-500">Files stay in your browser until you choose a tool. PDF, JPG and DOCX are supported.</p>
    </FileToolWorkspace>;
}
