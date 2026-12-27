import type {ReactNode} from 'react';

export function AdminPageHeader({title, description, actions, children}: {
    title: string;
    description?: ReactNode;
    actions?: ReactNode;
    children?: ReactNode;
}) {
    return <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
            <h1 className="break-words text-[22px] font-semibold leading-tight tracking-[-0.02em] text-[var(--admin-text)]">{title}</h1>
            {(description || children) && <div className="mt-1 max-w-3xl text-[13px] leading-5 text-[var(--admin-text-muted)]">{description ?? children}</div>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>;
}
