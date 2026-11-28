import type {PropsWithChildren} from 'react';

export function AdminPageHeader({title, children}: PropsWithChildren<{title: string}>) {
    return <div className="min-w-0">
        <h1 className="break-words text-2xl font-bold tracking-tight text-brand-heading sm:text-3xl">{title}</h1>
        {children && <div className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">{children}</div>}
    </div>;
}
