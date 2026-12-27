import {BadgeCheck,Binary,Braces,CaseUpper,Clock3,Columns2,Crop,FileImage,FileOutput,FilePlus2,Files,FileText,FileType2,FileX2,Fingerprint,ImageDown,Images,KeyRound,ListOrdered,ListX,LockOpen,Minimize2,QrCode,Quote,Receipt,Repeat2,RotateCw,Scaling,ScanText,Scissors,ShieldCheck,Stamp,WholeWord,Wrench,type IconComponent} from '@/components/icons';
import {cn} from '@/lib/utils';

const icons: Record<string, IconComponent> = {BadgeCheck,Binary,Braces,CaseUpper,Clock3,Columns2,Crop,FileImage,FileOutput,FilePlus2,Files,FileText,FileType2,FileX2,Fingerprint,ImageDown,Images,KeyRound,ListOrdered,ListX,LockOpen,Minimize2,QrCode,Quote,Receipt,Repeat2,RotateCw,Scaling,ScanText,Scissors,ShieldCheck,Stamp,WholeWord};

export function ToolIcon({icon, iconUrl, size = 20, className}: {icon: string; iconUrl?: string | null; size?: number; className?: string}) {
    if (iconUrl) {
        return <img
            src={iconUrl}
            alt=""
            width={size}
            height={size}
            loading="lazy"
            className={cn('shrink-0 object-contain', className)}
            style={{width: size, height: size}}
        />;
    }

    const Icon = icons[icon] ?? Wrench;

    return <Icon aria-hidden="true" size={size} className={className}/>;
}

export function ToolIconTile({icon, iconUrl, background = '#3B82F6', size = 20, className, iconClassName}: {
    icon: string;
    iconUrl?: string | null;
    background?: string | null;
    size?: number;
    className?: string;
    iconClassName?: string;
}) {
    const tileBackground = background || '#3B82F6';
    const fallbackColor = contrastColor(tileBackground);

    return <span
        className={cn('grid shrink-0 place-items-center overflow-hidden rounded-xl', className)}
        style={{backgroundColor: tileBackground, color: iconUrl ? undefined : fallbackColor}}
    >
        <ToolIcon icon={icon} iconUrl={iconUrl} size={size} className={cn('max-h-[68%] max-w-[68%]', iconClassName)}/>
    </span>;
}

export function contrastColor(hex: string): string {
    const normalized = hex.replace('#', '');

    if (! /^[0-9a-f]{6}$/i.test(normalized)) {
        return '#FFFFFF';
    }

    const red = parseInt(normalized.slice(0, 2), 16);
    const green = parseInt(normalized.slice(2, 4), 16);
    const blue = parseInt(normalized.slice(4, 6), 16);
    const luminance = (red * 299 + green * 587 + blue * 114) / 1000;

    return luminance >= 150 ? '#18181B' : '#FFFFFF';
}
