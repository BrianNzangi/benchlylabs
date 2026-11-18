import {Slot} from '@radix-ui/react-slot';
import {cva, type VariantProps} from 'class-variance-authority';
import {forwardRef, type ButtonHTMLAttributes} from 'react';
import {cn} from '@/lib/utils';

export const buttonVariants = cva('inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:pointer-events-none disabled:opacity-50', {
    variants: {
        variant: {
            default: 'bg-brand-secondary text-white hover:bg-brand-primary',
            outline: 'border bg-white text-slate-700 hover:bg-slate-100',
            ghost: 'text-slate-700 hover:bg-slate-100',
        },
        size: {
            default: 'min-h-11 px-4 py-2',
            sm: 'min-h-7 px-2.5 py-1 text-xs font-medium',
            icon: 'size-9 p-0',
        },
    },
    defaultVariants: {variant: 'default', size: 'default'},
});

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & VariantProps<typeof buttonVariants> & {asChild?: boolean};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(({className, variant, size, type = 'button', asChild = false, ...props}, ref) => {
    const Component = asChild ? Slot : 'button';

    return <Component ref={ref} {...(asChild ? {} : {type})} className={cn(buttonVariants({variant, size}), className)} {...props}/>;
});
Button.displayName = 'Button';

