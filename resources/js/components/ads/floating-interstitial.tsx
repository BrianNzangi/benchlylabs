import {X} from '@/components/icons';
import {useCallback, useEffect, useState} from 'react';
import {AdSlot} from '@/components/ads/ad-slot';
import {useAdConsent} from '@/components/ads/ad-consent';
import type {AdConfig} from '@/types';

type Props = {
    placement: string;
    config: AdConfig;
    visible: boolean;
    delayMs?: number;
};

function storageKey(placement: string, state: 'dismissed' | 'shown'): string {
    return `benchly.ads.interstitial.${placement}.${state}`;
}

export function FloatingInterstitial({placement, config, visible, delayMs = 7000}: Props) {
    const [dismissed, setDismissed] = useState(() => {
        if (typeof window === 'undefined') {
            return false;
        }

        try {
            return window.sessionStorage.getItem(storageKey(placement, 'dismissed')) === '1';
        } catch {
            return false;
        }
    });
    const [shown, setShown] = useState(() => {
        if (typeof window === 'undefined') {
            return false;
        }

        try {
            return window.sessionStorage.getItem(storageKey(placement, 'shown')) === '1';
        } catch {
            return false;
        }
    });
    const [open, setOpen] = useState(false);
    const {consent} = useAdConsent();
    const creative = config.creatives?.[placement];
    const consentBlocked = config.consentRequired && consent !== 'granted';
    const canRender = config.enabled && Boolean(creative) && !consentBlocked && !dismissed;

    useEffect(() => {
        if (!visible) {
            setOpen(false);

            return;
        }

        if (!canRender || shown) {
            return;
        }

        const timer = window.setTimeout(() => {
            setOpen(true);
            setShown(true);

            try {
                window.sessionStorage.setItem(storageKey(placement, 'shown'), '1');
            } catch {
                // Session persistence is best effort.
            }
        }, Math.max(0, delayMs));

        return () => window.clearTimeout(timer);
    }, [canRender, delayMs, placement, shown, visible]);

    const dismiss = useCallback(() => {
        setOpen(false);
        setDismissed(true);

        try {
            window.sessionStorage.setItem(storageKey(placement, 'dismissed'), '1');
        } catch {
            // Session persistence is best effort.
        }
    }, [placement]);

    useEffect(() => {
        if (!open) {
            return;
        }

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                dismiss();
            }
        };

        window.addEventListener('keydown', handleKeyDown);

        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [dismiss, open]);

    if (!open || !canRender) {
        return null;
    }

    return <div
        role="complementary"
        aria-label="Sponsored message"
        className="fixed inset-x-3 bottom-3 z-40 sm:inset-x-auto sm:bottom-5 sm:right-5 sm:w-[320px]"
    >
        <div className="max-h-[min(70vh,360px)] overflow-y-auto rounded-xl border bg-white p-2 shadow-xl">
            <div className="flex items-center justify-between px-1 pb-1">
                <span className="text-[10px] font-semibold uppercase tracking-[.2em] text-slate-400">Sponsored</span>
                <button
                    type="button"
                    onClick={dismiss}
                    aria-label="Close advertisement"
                    className="grid size-7 place-items-center rounded-full text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary"
                >
                    <X aria-hidden="true" size={14}/>
                </button>
            </div>
            <AdSlot placement={placement} config={config} variant="card" showLabel={false}/>
        </div>
    </div>;
}
