import {BadgeCheck,Binary,Braces,CaseUpper,Clock3,Columns2,Crop,FileImage,FileOutput,FilePlus2,Files,FileText,FileType2,FileX2,Fingerprint,ImageDown,Images,KeyRound,ListOrdered,ListX,LockOpen,Minimize2,QrCode,Quote,Receipt,Repeat2,RotateCw,Scaling,ScanText,Scissors,ShieldCheck,Stamp,WholeWord,Wrench,type IconComponent} from '@/components/icons';

const icons: Record<string, IconComponent> = {BadgeCheck,Binary,Braces,CaseUpper,Clock3,Columns2,Crop,FileImage,FileOutput,FilePlus2,Files,FileText,FileType2,FileX2,Fingerprint,ImageDown,Images,KeyRound,ListOrdered,ListX,LockOpen,Minimize2,QrCode,Quote,Receipt,Repeat2,RotateCw,Scaling,ScanText,Scissors,ShieldCheck,Stamp,WholeWord};

export function ToolIcon({icon, size = 20, className}: {icon: string; size?: number; className?: string}) {
    const Icon = icons[icon] ?? Wrench;

    return <Icon aria-hidden="true" size={size} className={className}/>;
}
