import type {ReactNode} from 'react';
import {cn} from '@/lib/utils';

export type StatusTone = 'green' | 'blue' | 'slate' | 'amber' | 'rose' | 'violet';

const toneNames: Record<StatusTone, string> = {
    green: 'green',
    blue: 'blue',
    slate: 'slate',
    amber: 'amber',
    rose: 'red',
    violet: 'violet',
};

export function StatusBadge({children, tone = 'slate', dot = false, className}: {children: ReactNode; tone?: StatusTone; dot?: boolean; className?: string}) {
    return <span data-tone={toneNames[tone]} className={cn('admin-badge', className)}>
        {dot && <span className="admin-badge-dot" aria-hidden="true"/>}
        {children}
    </span>;
}
