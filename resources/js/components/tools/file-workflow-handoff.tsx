import {useEffect, useRef} from 'react';
import {track} from '@/lib/analytics';
import {claimFileHandoff} from '@/lib/file-router';

type Props = {
    route: string;
    acceptedFormats: string[];
    acceptedTargets?: string[];
    onClaim: (file: File, sourceFormat: string) => void;
    toolId: string;
};

export function FileWorkflowHandoff({route, acceptedFormats, acceptedTargets, onClaim, toolId}: Props) {
    const claim = useRef(onClaim);

    useEffect(() => {
        const handoff = claimFileHandoff({route, acceptedFormats, acceptedTargets});

        if (! handoff) {
            return;
        }

        claim.current(handoff.file, handoff.sourceFormat);
        track('universal_handoff_completed', {
            tool: toolId,
            file_type: handoff.sourceFormat,
            output_format: handoff.action.outputFormat ?? 'same',
            origin: handoff.origin,
        });
    }, [acceptedFormats, acceptedTargets, route, toolId]);

    return null;
}
