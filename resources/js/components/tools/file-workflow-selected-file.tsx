import {FilePlus2} from 'lucide-react';
import {SelectedFile} from '@/components/tools/selected-file';
import {formatFileSize} from '@/lib/format-file-size';

export function FileWorkflowSelectedFile({file,format,accept,onReplace,onRemove,disabled=false}:{file:File;format:string;accept:string;onReplace:(file:File)=>void;onRemove:()=>void;disabled?:boolean}){
    return <div className="rounded-xl border bg-white p-4 shadow-sm sm:p-6"><p className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">Selected file</p><SelectedFile name={file.name} metadata={`${format.toUpperCase()} · ${formatFileSize(file.size)}`} onRemove={onRemove} disabled={disabled}/><label className="mt-3 inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border bg-white px-3 text-sm font-semibold text-brand-ink hover:bg-brand-soft focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-brand-secondary"><FilePlus2 size={16}/>Replace file<input type="file" accept={accept} disabled={disabled} className="sr-only" onChange={event=>{const replacement=event.target.files?.[0];if(replacement)onReplace(replacement);event.currentTarget.value='';}}/></label></div>;
}
