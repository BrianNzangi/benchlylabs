import {createContext, useCallback, useContext, useEffect, useMemo, useState, type PropsWithChildren} from 'react';

const STORAGE_KEY = 'benchly.ads.consent';

export type AdConsent = 'granted' | 'denied' | null;

type AdConsentContextValue = {
    consent: AdConsent;
    required: boolean;
    settingsOpen: boolean;
    openSettings: () => void;
    closeSettings: () => void;
    grant: () => void;
    deny: () => void;
};

type ConsentWindow = Window & {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
};

const fallback: AdConsentContextValue = {
    consent: 'granted',
    required: false,
    settingsOpen: false,
    openSettings: () => {},
    closeSettings: () => {},
    grant: () => {},
    deny: () => {},
};

const AdConsentContext = createContext<AdConsentContextValue | null>(null);

export function AdConsentProvider({required, children}: PropsWithChildren<{required: boolean}>) {
    const [consent, setConsent] = useState<AdConsent>(null);
    const [settingsOpen, setSettingsOpen] = useState(false);

    useEffect(() => {
        let stored: string | null = null;

        try {
            stored = window.localStorage.getItem(STORAGE_KEY);
        } catch {
            stored = null;
        }

        const next = stored === 'granted' || stored === 'denied' ? stored : null;
        setConsent(next);
        setSettingsOpen(next === null && required);
    }, [required]);

    useEffect(() => {
        const target = window as ConsentWindow;
        target.dataLayer = target.dataLayer ?? [];
        target.gtag = target.gtag ?? function gtag() {
            target.dataLayer?.push(arguments);
        };

        const granted = consent === 'granted';
        target.gtag('consent', consent === null ? 'default' : 'update', {
            ad_storage: granted ? 'granted' : 'denied',
            ad_user_data: granted ? 'granted' : 'denied',
            ad_personalization: granted ? 'granted' : 'denied',
            analytics_storage: granted ? 'granted' : 'denied',
        });
    }, [consent]);

    const persist = useCallback((next: Exclude<AdConsent, null>) => {
        try {
            window.localStorage.setItem(STORAGE_KEY, next);
        } catch {
            // Storage may be unavailable in private browsing; the choice still applies for this visit.
        }

        setConsent(next);
        setSettingsOpen(false);
    }, []);

    const value = useMemo<AdConsentContextValue>(() => ({
        consent,
        required,
        settingsOpen,
        openSettings: () => setSettingsOpen(true),
        closeSettings: () => setSettingsOpen(false),
        grant: () => persist('granted'),
        deny: () => persist('denied'),
    }), [consent, persist, required, settingsOpen]);

    return <AdConsentContext.Provider value={value}>{children}</AdConsentContext.Provider>;
}

export function useAdConsent(): AdConsentContextValue {
    return useContext(AdConsentContext) ?? fallback;
}

export function AdConsentBanner() {
    const {required, settingsOpen, grant, deny, closeSettings} = useAdConsent();

    if (!required || !settingsOpen) {
        return null;
    }

    return <div className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-3xl rounded-xl border bg-white p-4 shadow-lg sm:inset-x-6 sm:p-5">
        <div role="dialog" aria-labelledby="ad-consent-title" aria-describedby="ad-consent-description" className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="min-w-0 flex-1">
                <h2 id="ad-consent-title" className="text-base font-semibold text-brand-heading">Advertising cookies</h2>
                <p id="ad-consent-description" className="mt-1 text-sm leading-6 text-slate-600">We use Google AdSense and affiliate partners to keep these tools free. With your consent they may set cookies and use device identifiers to show and measure ads. Read our <a href="/pages/privacy-policy" className="font-semibold text-[var(--link)] underline underline-offset-2">privacy policy</a>.</p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2">
                <button type="button" onClick={deny} className="min-h-10 rounded-lg border px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50">Reject non-essential</button>
                <button type="button" onClick={grant} className="min-h-10 rounded-lg bg-brand-secondary px-4 text-sm font-semibold text-white hover:bg-brand-primary">Accept ads</button>
            </div>
        </div>
        <button type="button" onClick={closeSettings} className="mt-3 text-xs font-semibold text-slate-500 underline underline-offset-2 hover:text-slate-700">Close and keep current choice</button>
    </div>;
}
