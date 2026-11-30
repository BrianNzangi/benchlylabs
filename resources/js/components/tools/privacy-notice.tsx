import {LockKeyhole} from '@/components/icons';
import type {ReactNode} from 'react';

type Props = {
    ttlMinutes: number;
    note?: ReactNode;
};

/**
 * Single source of truth for the temporary-storage policy shown on every tool
 * page. Tool pages must not repeat this copy inside the canvas or result cards.
 */
export function PrivacyNotice({ttlMinutes, note}: Props) {
    return <p className="flex items-start justify-center gap-2 text-sm text-emerald-700">
        <LockKeyhole aria-hidden="true" className="mt-0.5 shrink-0" size={15}/>
        <span>Private temporary storage · files are automatically deleted after {ttlMinutes} minutes.{note && <> {note}</>}</span>
    </p>;
}
