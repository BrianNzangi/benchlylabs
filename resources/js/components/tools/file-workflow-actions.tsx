import {useState} from 'react';
import {FileActionRecommendations} from '@/components/tools/file-action-recommendations';
import {track} from '@/lib/analytics';
import type {FileActionManifest} from '@/lib/file-router';

export function FileWorkflowActions({file,sourceFormat,manifest,currentToolId,startAgainLabel,onStartAgain}:{file:File|null;sourceFormat:string|null;manifest:FileActionManifest;currentToolId:string;startAgainLabel:string;onStartAgain:()=>void}){
    const [changing,setChanging]=useState(false);
    const restart=()=>{track('workflow_restarted',{tool_slug:currentToolId});onStartAgain();};
    const toggleActions=()=>{setChanging(value=>{if(!value)track('workflow_action_change_opened',{tool_slug:currentToolId,source_format:sourceFormat??'unknown'});return !value;});};
    return <div className="mt-5"><div className="flex flex-wrap justify-center gap-3"><button type="button" onClick={restart} className="rounded-lg border bg-white px-5 py-2.5 font-semibold">{startAgainLabel}</button>{file&&sourceFormat&&<button type="button" onClick={toggleActions} aria-expanded={changing} className="rounded-lg border border-brand-secondary/30 bg-brand-soft px-5 py-2.5 font-semibold text-brand-ink">Change action</button>}</div>{changing&&file&&sourceFormat&&<div className="mt-4"><FileActionRecommendations file={file} sourceFormat={sourceFormat} manifest={manifest} currentToolId={currentToolId}/></div>}</div>;
}
