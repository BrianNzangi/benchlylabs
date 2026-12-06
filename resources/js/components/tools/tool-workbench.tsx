import {Link} from '@inertiajs/react';
import type {PropsWithChildren, ReactNode} from 'react';
import {AdSlot} from '@/components/ads/ad-slot';
import {SiteContainer} from '@/components/layout/site-container';
import {PrivacyNotice} from '@/components/tools/privacy-notice';
import {ToolToolbar} from '@/components/tools/tool-toolbar';
import type {AdConfig} from '@/types';

type Props = PropsWithChildren<{
    title: string;
    description: string;
    ads: AdConfig;
    actions?: ReactNode;
    toolbar?: ReactNode;
    privacyTtlMinutes: number;
    privacyNote?: ReactNode;
    related?: ReactNode;
    supporting?: ReactNode;
    showResultAd?: boolean;
    toolbarScroll?: boolean;
}>;

export function ToolWorkbench({title, description, ads, actions, toolbar, privacyTtlMinutes, privacyNote, related, supporting, showResultAd = true, toolbarScroll = true, children}: Props) {
    return <>
        <header className="sticky top-0 z-30">
            <div className="border-b bg-white">
                <SiteContainer>
                    <div className="grid h-14 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 sm:h-16">
                        <Link href="/" aria-label="Benchly Labs home" className="shrink-0 justify-self-start focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-secondary">
                            <img src="/brand/benchly-labs-logo.png" alt="Benchly Labs" className="h-6 w-auto dark:hidden sm:h-7"/>
                            <img src="/brand/benchly-labs-logo-light.png" alt="Benchly Labs" className="hidden h-6 w-auto dark:block sm:h-7"/>
                        </Link>
                        <div className="min-w-0 text-center">
                            <h1 className="truncate text-sm font-semibold text-brand-heading sm:text-base">{title}</h1>
                            <p className="sr-only">{description}</p>
                        </div>
                        <div className="justify-self-end">{actions}</div>
                    </div>
                </SiteContainer>
            </div>
            {toolbar && <div className="border-b bg-(--background)">
                <SiteContainer className="py-1.5">
                    <ToolToolbar scroll={toolbarScroll}>{toolbar}</ToolToolbar>
                </SiteContainer>
            </div>}
        </header>

        <main>
            <SiteContainer>
                <AdSlot placement="tool-top" config={ads}/>
            </SiteContainer>

            <div className="bg-(--background)">
                <SiteContainer className="py-6 sm:py-8">
                    {children}
                </SiteContainer>
            </div>

            <SiteContainer className="pb-10">
                {showResultAd && <AdSlot placement="tool-result" config={ads}/>}
                <div className="mt-5"><PrivacyNotice ttlMinutes={privacyTtlMinutes} note={privacyNote}/></div>
                {supporting && <section className="mt-10">{supporting}</section>}
                {related && <section className="mt-10">{related}</section>}
            </SiteContainer>
        </main>
    </>;
}
