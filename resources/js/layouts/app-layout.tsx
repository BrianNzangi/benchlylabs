import {usePage} from '@inertiajs/react';
import type {PropsWithChildren} from 'react';
import {AdConsentBanner, AdConsentProvider} from '@/components/ads/ad-consent';
import {Footer} from '@/components/layout/footer';
import {Header} from '@/components/layout/header';

type SharedProps = {adConsentRequired?: boolean};

export function AppLayout({children, showHeader = true, showFooter = true}: PropsWithChildren<{showHeader?: boolean; showFooter?: boolean}>) {
    const {props} = usePage<SharedProps>();

    return <AdConsentProvider required={props.adConsentRequired ?? false}>
        <div className="flex min-h-screen flex-col">{showHeader && <Header/>}<div className="min-w-0 flex-1">{children}</div>{showFooter && <Footer/>}</div>
        <AdConsentBanner/>
    </AdConsentProvider>;
}
