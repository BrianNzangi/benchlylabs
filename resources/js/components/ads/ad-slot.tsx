import {useEffect, useRef} from 'react';
import {cn} from '@/lib/utils';
import type {AdConfig, AdCreative} from '@/types';
import {useAdConsent} from './ad-consent';

const ADSENSE_SCRIPT = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js';
let adsenseLoader: Promise<void> | null = null;

function loadAdsense(client: string): Promise<void> {
    if (adsenseLoader) {
        return adsenseLoader;
    }

    adsenseLoader = new Promise((resolve, reject) => {
        if (document.querySelector('script[data-benchly-adsense]')) {
            resolve();
            return;
        }

        const script = document.createElement('script');
        script.src = `${ADSENSE_SCRIPT}?client=${encodeURIComponent(client)}`;
        script.async = true;
        script.crossOrigin = 'anonymous';
        script.dataset.benchlyAdsense = 'true';
        script.onload = () => resolve();
        script.onerror = () => reject(new Error('AdSense failed to load.'));
        document.head.appendChild(script);
    });

    return adsenseLoader;
}

function AdSenseUnit({creative, minHeight}: {creative: Extract<AdCreative, {type: 'adsense'}>; minHeight: number}) {
    useEffect(() => {
        let cancelled = false;

        loadAdsense(creative.client)
            .then(() => {
                if (cancelled) {
                    return;
                }

                const target = window as Window & {adsbygoogle?: unknown[]};
                target.adsbygoogle = target.adsbygoogle ?? [];

                try {
                    target.adsbygoogle.push({});
                } catch {
                    // AdSense rejects duplicate pushes for the same unit.
                }
            })
            .catch(() => {});

        return () => {
            cancelled = true;
        };
    }, [creative.client, creative.slot]);

    return <ins
        className="adsbygoogle block w-full"
        style={{display: 'block', minHeight}}
        data-ad-client={creative.client}
        data-ad-slot={creative.slot}
        data-ad-format="auto"
        data-full-width-responsive="true"
        data-adtest={creative.testMode ? 'on' : undefined}
    />;
}

function ManagedCreative({creative}: {creative: Extract<AdCreative, {type: 'managed'}>}) {
    if (creative.html) {
        return <div className="max-w-full [&_a]:inline-block [&_img]:mx-auto [&_img]:h-auto [&_img]:max-w-full" dangerouslySetInnerHTML={{__html: creative.html}}/>;
    }

    if (creative.format === 'link') {
        return <a href={creative.clickUrl} rel="sponsored nofollow noopener" target="_blank" className="text-sm font-semibold text-[var(--link)] underline underline-offset-2">{creative.name}</a>;
    }

    if (creative.imageUrl) {
        return <a href={creative.clickUrl} rel="sponsored nofollow noopener" target="_blank" className="inline-block max-w-full"><img src={creative.imageUrl} alt={creative.altText ?? creative.name} className="mx-auto h-auto max-w-full" loading="lazy"/></a>;
    }

    return null;
}

export function AdSlot({placement, config, variant = 'banner', showLabel = true}: {placement: string; config: AdConfig; variant?: 'banner' | 'rail' | 'card'; showLabel?: boolean}) {
    const {consent} = useAdConsent();
    const creative = config.creatives?.[placement];
    const minHeight = config.placements?.[placement]?.min_height ?? 90;
    const consentBlocked = config.consentRequired && consent !== 'granted';

    if (!config.enabled || !creative || consentBlocked) {
        return null;
    }

    return <aside
        aria-label="Advertisement"
        data-placement={placement}
        className={cn('flex flex-col items-center justify-center gap-1 overflow-hidden', variant === 'rail' && 'rounded-lg', variant === 'card' && 'w-full rounded-lg [&_img]:max-h-[280px] [&_img]:w-auto [&_img]:object-contain', variant === 'banner' && 'my-5 w-full')}
        style={{minHeight}}
    >
        {showLabel && creative.type === 'managed' && <span className="text-[10px] font-semibold uppercase tracking-[.2em] text-slate-400">Sponsored</span>}
        {creative.type === 'managed' ? <ManagedCreative creative={creative}/> : <AdSenseUnit creative={creative} minHeight={minHeight}/>}
    </aside>;
}
