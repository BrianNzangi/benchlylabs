import {ChevronDown, ChevronLeft, ChevronRight, ChevronUp} from '@/components/icons';
import {useEffect, useRef, type ComponentProps} from 'react';
import {DayButton, DayPicker} from 'react-day-picker';
import {buttonVariants} from '@/components/ui/button';
import {cn} from '@/lib/utils';

function CalendarDayButton({className, day, modifiers, ...props}: ComponentProps<typeof DayButton>) {
    const ref = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        if (modifiers.focused) {
            ref.current?.focus();
        }
    }, [modifiers.focused]);

    return <button ref={ref} type="button" data-day={day.isoDate} {...props} className={cn('inline-flex size-9 items-center justify-center rounded-md text-sm font-normal text-slate-800 transition hover:bg-slate-100 disabled:cursor-not-allowed', modifiers.selected && 'bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-primary)]', !modifiers.selected && modifiers.today && 'bg-slate-100 font-semibold', !modifiers.selected && modifiers.outside && 'text-slate-400', !modifiers.selected && modifiers.disabled && 'text-slate-300 opacity-50', className)}/>;
}

export function Calendar({className, classNames, showOutsideDays = true, components, ...props}: ComponentProps<typeof DayPicker>) {
    return <DayPicker
        showOutsideDays={showOutsideDays}
        className={cn('p-3', className)}
        classNames={{
            root: 'relative w-fit',
            months: 'flex flex-col gap-4',
            month: 'flex w-full flex-col gap-4',
            nav: 'absolute inset-x-0 top-0 flex w-full items-center justify-between',
            button_previous: cn(buttonVariants({variant: 'ghost', size: 'icon'}), 'size-8 text-slate-600'),
            button_next: cn(buttonVariants({variant: 'ghost', size: 'icon'}), 'size-8 text-slate-600'),
            month_caption: 'flex h-8 w-full items-center justify-center',
            caption_label: 'text-sm font-semibold text-brand-strong',
            month_grid: 'w-full border-collapse',
            weekdays: 'flex',
            weekday: 'w-9 text-[0.8rem] font-medium text-slate-500',
            week: 'mt-1 flex w-full',
            day: 'relative size-9 p-0 text-center',
            hidden: 'invisible',
            ...classNames,
        }}
        components={{
            DayButton: CalendarDayButton,
            Chevron: ({orientation, className: chevronClassName, ...chevronProps}) => {
                const Icon = orientation === 'left' ? ChevronLeft : orientation === 'right' ? ChevronRight : orientation === 'up' ? ChevronUp : ChevronDown;
                return <Icon className={cn('size-4', chevronClassName)} {...chevronProps}/>;
            },
            ...components,
        }}
        {...props}
    />;
}
