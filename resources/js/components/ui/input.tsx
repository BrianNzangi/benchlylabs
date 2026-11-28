import {forwardRef, type InputHTMLAttributes} from 'react';
import {cn} from '@/lib/utils';

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(({className, type = 'text', ...props}, ref) => <input ref={ref} type={type} className={cn('min-h-11 w-full rounded-lg border bg-white px-3 py-2 text-sm text-brand-strong shadow-xs outline-none placeholder:text-slate-400 focus:border-brand-secondary focus:ring-2 focus:ring-brand-secondary/20 disabled:cursor-not-allowed disabled:opacity-50', className)} {...props}/>);
Input.displayName = 'Input';
