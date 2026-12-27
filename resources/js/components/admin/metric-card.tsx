import type {IconComponent} from '@/components/icons';
import type {ReactNode} from 'react';
import {SummaryCard, type AdminTone} from '@/components/admin/admin-ui';

export function MetricCard({label, value, note, icon, tone = 'neutral', visual}: {
    label: string;
    value: string;
    note: string;
    icon: IconComponent;
    tone?: AdminTone;
    visual?: ReactNode;
}) {
    return <SummaryCard label={label} value={value} note={note} icon={icon} tone={tone} visual={visual}/>;
}
