import type {PropsWithChildren} from 'react';
import {AdSlot} from '@/components/ads/ad-slot';
import {cn} from '@/lib/utils';
import type {AdConfig} from '@/types';

export function AdRailLayout({ads, children, sides = 'both'}: PropsWithChildren<{ads: AdConfig; sides?: 'both' | 'left' | 'right'}>) {
    return <div className={cn('grid items-start gap-6', sides === 'both' && '2xl:grid-cols-[160px_minmax(0,1fr)_160px]', sides === 'left' && '2xl:grid-cols-[160px_minmax(0,1fr)]', sides === 'right' && '2xl:grid-cols-[minmax(0,1fr)_160px]')}>
        {sides !== 'right' && <div className="sticky top-24 hidden w-40 self-start 2xl:block"><AdSlot placement="tool-left" config={ads} variant="rail"/></div>}
        <div className="min-w-0">{children}</div>
        {sides !== 'left' && <div className="sticky top-24 hidden w-40 self-start 2xl:block"><AdSlot placement="tool-right" config={ads} variant="rail"/></div>}
    </div>;
}
