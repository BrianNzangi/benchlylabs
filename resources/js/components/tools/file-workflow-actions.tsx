import {useState} from 'react';
import {FileActionRecommendations} from '@/components/tools/file-action-recommendations';
import {track} from '@/lib/analytics';
import {cn} from '@/lib/utils';
import type {FileActionManifest} from '@/lib/file-router';

type Props = {
    file: File | null;
    sourceFormat: string | null;
    manifest: FileActionManifest;
    currentToolId: string;
    startAgainLabel: string;
    onStartAgain: () => void;
    /** `stacked` is used by the result sidebar; `inline` keeps the centered row. */
    layout?: 'inline' | 'stacked';
};

export function FileWorkflowActions({file, sourceFormat, manifest, currentToolId, startAgainLabel, onStartAgain, layout = 'inline'}: Props) {
    const [changing, setChanging] = useState(false);
    const stacked = layout === 'stacked';
    const restart = () => {
        track('workflow_restarted', {tool_slug: currentToolId});
        onStartAgain();
    };
    const toggleActions = () => {
        setChanging(value => {
            if (! value) {
                track('workflow_action_change_opened', {tool_slug: currentToolId, source_format: sourceFormat ?? 'unknown'});
            }

            return ! value;
        });
    };
    const actionButtonClass = stacked
        ? 'w-full rounded-lg border bg-white px-4 py-2.5 text-sm font-semibold text-brand-strong transition-colors hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary'
        : 'rounded-lg border bg-white px-5 py-2.5 font-semibold transition-colors hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary';

    return <div className={stacked ? 'grid gap-2' : 'mt-5'}>
        <div className={cn('flex', stacked ? 'flex-col gap-2' : 'flex-wrap justify-center gap-3')}>
            <button type="button" onClick={restart} className={actionButtonClass}>{startAgainLabel}</button>
            {file && sourceFormat && <button type="button" onClick={toggleActions} aria-expanded={changing} className={cn(actionButtonClass, 'border-brand-secondary/30 bg-brand-soft text-brand-ink')}>Change action</button>}
        </div>
        {changing && file && sourceFormat && <div className={stacked ? '' : 'mt-4'}><FileActionRecommendations file={file} sourceFormat={sourceFormat} manifest={manifest} currentToolId={currentToolId}/></div>}
    </div>;
}
