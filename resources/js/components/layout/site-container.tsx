import type {HTMLAttributes, PropsWithChildren} from 'react';
import {cn} from '@/lib/utils';

type SiteContainerProps = PropsWithChildren<HTMLAttributes<HTMLDivElement> & {
    size?: 'default' | 'narrow';
}>;

export function SiteContainer({children, className, size = 'default', ...props}: SiteContainerProps) {
    return <div className={cn('mx-auto w-full px-4 sm:px-6 lg:px-8', size === 'narrow' ? 'max-w-3xl' : 'max-w-7xl', className)} {...props}>{children}</div>;
}
