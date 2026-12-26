import {usePage} from '@inertiajs/react';
import {Share} from '@/components/icons';
import {SocialFacebookIcon, SocialLinkedInIcon, SocialXIcon} from '@/components/social-icons';
import {Popover, PopoverContent, PopoverTrigger} from '@/components/ui/popover';
import {cn} from '@/lib/utils';
import {useState} from 'react';

export function ToolShareWidget() {
    const page = usePage<{appUrl?: string}>();
    const [open, setOpen] = useState(false);
    const [expanded, setExpanded] = useState(false);
    const sharePath = page.url.split(/[?#]/, 1)[0];
    const baseUrl = (page.props.appUrl ?? '').replace(/\/$/, '');
    const shareUrl = encodeURIComponent(`${baseUrl}${sharePath}`);
    const shareText = encodeURIComponent('Check out this free PDF tool on Benchly Labs.');
    const shareLinks = [
        {label: 'Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${shareUrl}`, icon: <SocialFacebookIcon size={16}/>},
        {label: 'X', href: `https://twitter.com/intent/tweet?url=${shareUrl}&text=${shareText}`, icon: <SocialXIcon size={14} className="text-slate-900"/>},
        {label: 'LinkedIn', href: `https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}`, icon: <SocialLinkedInIcon size={15}/>},
    ];

    return <div
        aria-label="Want to support us?"
        role="group"
        className="fixed bottom-[4.75rem] right-5 z-40 flex items-center"
        onMouseEnter={() => setExpanded(true)}
        onMouseLeave={() => {
            if (!open) {
                setExpanded(false);
            }
        }}
        onBlur={event => {
            if (!open && !event.currentTarget.contains(event.relatedTarget as Node | null)) {
                setExpanded(false);
            }
        }}
    >
        <Popover open={open} onOpenChange={value => {
            setOpen(value);
            if (!value) {
                setExpanded(false);
            }
        }}>
            <PopoverTrigger asChild>
                <button type="button" aria-label="Share this tool" onFocus={() => setExpanded(true)} className={cn(
                    'inline-flex h-12 items-center rounded-full bg-brand-primary text-sm font-semibold text-white shadow-lg transition-colors hover:bg-brand-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary',
                    expanded || open ? 'gap-2 pl-5 pr-3' : 'w-12 justify-center',
                )}>
                    {(expanded || open) && 'Share'}
                    <span className="grid size-8 place-items-center rounded-full bg-white/20"><Share aria-hidden="true" size={18}/></span>
                </button>
            </PopoverTrigger>
            <PopoverContent side="top" align="end" sideOffset={10} className="w-auto rounded-full border bg-white p-1.5 shadow-lg">
                <div className="flex items-center gap-1">
                    {shareLinks.map(link => <a key={link.label} href={link.href} target="_blank" rel="noopener noreferrer" aria-label={`Share on ${link.label}`} title={`Share on ${link.label}`} className="grid size-9 place-items-center rounded-full transition-colors hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary">
                        {link.icon}
                    </a>)}
                </div>
            </PopoverContent>
        </Popover>
    </div>;
}
