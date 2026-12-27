export type FileAction={toolId:string;toolName:string;route:string;icon:string;iconUrl?:string|null;iconBackground?:string;artworkUrl?:string|null;processing:string;operation:string;group:string;priority:number;outputFormat:string|null;label:string;workflowEnabled?:boolean};
export type FileRecommendation={sourceFormat:string;sourceCategory:string;groups:{key:string;label:string;actions:FileAction[]}[]};
export type FileActionManifest=Record<string,FileRecommendation>;
export type Detection={format:string|null;category:string|null;error:string|null};

const mimeFormats:Record<string,string>={'application/pdf':'pdf','image/jpeg':'jpg','application/vnd.openxmlformats-officedocument.wordprocessingml.document':'docx'};
const extension=(name:string)=>name.toLowerCase().split('.').pop()??'';

export async function detectSupportedFile(file:File):Promise<Detection>{
 const bytes=new Uint8Array(await file.slice(0,16).arrayBuffer());let signature:string|null=null;
 if(bytes[0]===0x25&&bytes[1]===0x50&&bytes[2]===0x44&&bytes[3]===0x46)signature='pdf';
 else if(bytes[0]===0xff&&bytes[1]===0xd8&&bytes[2]===0xff)signature='jpg';
 const ext=extension(file.name)==='jpeg'?'jpg':extension(file.name);const mime=mimeFormats[file.type]??null;
 if(signature)return {format:signature,category:'pdf',error:null};
 if(['pdf','jpg'].includes(ext)||mime&&['pdf','jpg'].includes(mime))return {format:null,category:null,error:"We couldn't identify this file type."};
 if(ext==='docx'&&mime==='docx')return {format:'docx',category:'document',error:null};
 return {format:null,category:null,error:"We don't have a tool for this file type yet."};
}

export type FileHandoffOrigin='homepage'|'tool';
export type FileHandoff={file:File;sourceFormat:string;action:FileAction;origin:FileHandoffOrigin};
export type ClaimFileHandoffOptions={route:string;acceptedFormats:readonly string[];acceptedTargets?:readonly string[]};
let current:FileHandoff|null=null;
export function setFileHandoff(value:FileHandoff){current=value;}
export function claimFileHandoff({route,acceptedFormats,acceptedTargets}:ClaimFileHandoffOptions){if(current?.action.route!==route)return null;const value=current;current=null;if(!acceptedFormats.includes(value.sourceFormat))return null;const target=value.action.outputFormat;if(target&&(target===value.sourceFormat||!acceptedTargets?.includes(target)))return null;return value;}
export function clearFileHandoff(){current=null;}
export function workflowActionGroups(manifest:FileActionManifest,sourceFormat:string,currentToolId:string){return (manifest[sourceFormat]?.groups??[]).map(group=>({...group,actions:group.actions.filter(action=>action.workflowEnabled&&action.toolId!==currentToolId)})).filter(group=>group.actions.length>0);}
export function fileSizeBucket(bytes:number){if(bytes<1024*1024)return 'under_1mb';if(bytes<10*1024*1024)return '1_10mb';if(bytes<100*1024*1024)return '10_100mb';return 'over_100mb';}
