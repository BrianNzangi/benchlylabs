import * as SelectPrimitive from '@radix-ui/react-select';
import {Check, ChevronDown, ChevronUp} from 'lucide-react';
import {forwardRef, type ComponentProps, type SelectHTMLAttributes} from 'react';
import {cn} from '@/lib/utils';

export const Select = SelectPrimitive.Root;
export const SelectGroup = SelectPrimitive.Group;
export const SelectValue = SelectPrimitive.Value;

export const NativeSelect = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(({className, children, ...props}, ref) => <select ref={ref} className={cn('min-h-11 w-full appearance-none rounded-md border bg-white px-3 py-2 pr-9 text-sm font-medium text-slate-900 shadow-xs outline-none focus:ring-2 focus:ring-brand-secondary focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50', className)} {...props}>{children}</select>);
NativeSelect.displayName = 'NativeSelect';

export function SelectTrigger({className, children, ...props}: ComponentProps<typeof SelectPrimitive.Trigger>) {
    return <SelectPrimitive.Trigger className={cn('flex min-h-11 w-full items-center justify-between gap-2 rounded-md border bg-white px-3 py-2 text-sm font-medium text-slate-900 shadow-xs outline-none focus:ring-2 focus:ring-brand-secondary focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 [&>span]:truncate', className)} {...props}>{children}<SelectPrimitive.Icon asChild><ChevronDown className="size-4 shrink-0 opacity-60"/></SelectPrimitive.Icon></SelectPrimitive.Trigger>;
}

export function SelectContent({className, children, position = 'popper', ...props}: ComponentProps<typeof SelectPrimitive.Content>) {
    return <SelectPrimitive.Portal><SelectPrimitive.Content position={position} className={cn('z-50 max-h-80 min-w-[8rem] overflow-hidden rounded-md border bg-white text-slate-950 shadow-md data-[state=closed]:animate-out data-[state=open]:animate-in', position === 'popper' && 'w-[var(--radix-select-trigger-width)]', className)} {...props}><SelectPrimitive.ScrollUpButton className="flex h-7 items-center justify-center"><ChevronUp className="size-4"/></SelectPrimitive.ScrollUpButton><SelectPrimitive.Viewport className="p-1">{children}</SelectPrimitive.Viewport><SelectPrimitive.ScrollDownButton className="flex h-7 items-center justify-center"><ChevronDown className="size-4"/></SelectPrimitive.ScrollDownButton></SelectPrimitive.Content></SelectPrimitive.Portal>;
}

export function SelectLabel({className, ...props}: ComponentProps<typeof SelectPrimitive.Label>) { return <SelectPrimitive.Label className={cn('px-2 py-1.5 text-xs font-semibold text-slate-500', className)} {...props}/>; }

export function SelectItem({className, children, ...props}: ComponentProps<typeof SelectPrimitive.Item>) {
    return <SelectPrimitive.Item className={cn('relative flex w-full cursor-default select-none items-center rounded-sm py-2 pr-8 pl-2 text-sm outline-none focus:bg-brand-soft focus:text-brand-ink data-[disabled]:pointer-events-none data-[disabled]:opacity-50', className)} {...props}><span className="absolute right-2 flex size-4 items-center justify-center"><SelectPrimitive.ItemIndicator><Check className="size-4"/></SelectPrimitive.ItemIndicator></span><SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText></SelectPrimitive.Item>;
}

export function SelectSeparator({className, ...props}: ComponentProps<typeof SelectPrimitive.Separator>) { return <SelectPrimitive.Separator className={cn('-mx-1 my-1 h-px bg-slate-200', className)} {...props}/>; }
