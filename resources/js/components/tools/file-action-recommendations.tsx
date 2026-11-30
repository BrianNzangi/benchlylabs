import {router} from '@inertiajs/react';
import {ArrowRight} from '@/components/icons';
import {useState} from 'react';
import {Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue} from '@/components/ui/select';
import {track} from '@/lib/analytics';
import {setFileHandoff, workflowActionGroups, type FileAction, type FileActionManifest} from '@/lib/file-router';

const actionKey=(action:FileAction)=>`${action.toolId}:${action.outputFormat??'default'}`;

export function FileActionRecommendations({file,sourceFormat,manifest,currentToolId}:{file:File;sourceFormat:string;manifest:FileActionManifest;currentToolId:string}){
    const groups=workflowActionGroups(manifest,sourceFormat,currentToolId);
    const actions=groups.flatMap(group=>group.actions);
    const [selectedKey,setSelectedKey]=useState(actions[0]?actionKey(actions[0]):'');
    const selected=actions.find(action=>actionKey(action)===selectedKey);
    if(!actions.length)return <p className="text-sm text-slate-600">No other compatible actions are available for this file.</p>;
    const continueWithAction=()=>{if(!selected)return;setFileHandoff({file,sourceFormat,action:selected,origin:'tool'});track('workflow_action_changed',{source_format:sourceFormat,tool_slug:selected.toolId,operation:selected.operation});router.visit(selected.route);};
    return <div className="rounded-xl border bg-white p-4 text-left sm:p-5"><h3 className="font-bold">Choose another action</h3><p className="mt-1 text-sm text-slate-600">Your original file stays in this browser tab.</p><div className="mt-4 flex flex-col gap-3 sm:flex-row"><Select value={selectedKey} onValueChange={setSelectedKey}><SelectTrigger aria-label="Choose another compatible action" className="flex-1"><SelectValue/></SelectTrigger><SelectContent className="z-[70]">{groups.map(group=><SelectGroup key={group.key}><SelectLabel>{group.label}</SelectLabel>{group.actions.map(action=><SelectItem key={actionKey(action)} value={actionKey(action)}>{action.label}</SelectItem>)}</SelectGroup>)}</SelectContent></Select><button type="button" onClick={continueWithAction} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-brand-secondary px-5 font-semibold text-white hover:bg-brand-primary">Continue <ArrowRight size={18}/></button></div></div>;
}
