import {Link} from '@inertiajs/react';
import type {FormEventHandler, PropsWithChildren, ReactNode} from 'react';
import {AdSlot} from '@/components/ads/ad-slot';
import {SiteContainer} from '@/components/layout/site-container';
import {ThemeToggle} from '@/components/theme-toggle';
import {ToolFeedbackWidget} from '@/components/tools/tool-feedback-widget';
import {PrivacyNotice} from '@/components/tools/privacy-notice';
import {ToolToolbar} from '@/components/tools/tool-toolbar';
import type {AdConfig} from '@/types';

type Props = PropsWithChildren<{
    title: string;
    description: string;
    ads: AdConfig;
    actions?: ReactNode;
    toolbar?: ReactNode;
    sidebar?: ReactNode;
    workspaceHeader?: ReactNode;
    feedbackToolId?: string;
    formId?: string;
    onSubmit?: FormEventHandler<HTMLFormElement>;
    privacyTtlMinutes: number;
    privacyNote?: ReactNode;
    related?: ReactNode;
    supporting?: ReactNode;
    showResultAd?: boolean;
    toolbarScroll?: boolean;
}>;

export function ToolWorkbench({title, description, ads, actions, toolbar, sidebar, workspaceHeader, feedbackToolId, formId, onSubmit, privacyTtlMinutes, privacyNote, related, supporting, showResultAd = true, toolbarScroll = true, children}: Props) {
    const trailing = <>
        {showResultAd && <div className="mt-8"><AdSlot placement="tool-result" config={ads}/></div>}
        <div className="mt-5"><PrivacyNotice ttlMinutes={privacyTtlMinutes} note={privacyNote}/></div>
        {supporting && <section className="mt-10">{supporting}</section>}
        {related && <section className="mt-10">{related}</section>}
    </>;

    return <>
        <header className="sticky top-0 z-30">
            <div className="border-b bg-white">
                <div className="grid h-12 grid-cols-[1fr_auto_1fr] items-center gap-3 px-4 sm:px-6">
                    <Link href="/" aria-label="Benchly Labs home" className="shrink-0 justify-self-start focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-secondary">
                        <img src="/brand/benchly-labs-logo.png" alt="Benchly Labs" className="h-5 w-auto dark:hidden sm:h-6"/>
                        <img src="/brand/benchly-labs-logo-light.png" alt="Benchly Labs" className="hidden h-5 w-auto dark:block sm:h-6"/>
                    </Link>
                    <div className="min-w-0 text-center">
                        <h1 className="truncate text-sm font-semibold text-brand-heading">{title}</h1>
                        <p className="sr-only">{description}</p>
                    </div>
                    <div className="flex items-center gap-1 justify-self-end">
                        {actions}
                        <ThemeToggle/>
                    </div>
                </div>
            </div>
            {toolbar && <div className="border-b bg-(--background)">
                <SiteContainer className="py-1.5">
                    <ToolToolbar scroll={toolbarScroll}>{toolbar}</ToolToolbar>
                </SiteContainer>
            </div>}
        </header>

        <main>
            {sidebar ? <form id={formId} onSubmit={onSubmit} className="lg:grid lg:grid-cols-[300px_minmax(0,1fr)] xl:grid-cols-[320px_minmax(0,1fr)]">
                {sidebar}
                <div className="min-w-0 bg-(--background)">
                    <div className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8 xl:px-10">
                        {workspaceHeader}
                        {children}
                        {showResultAd && <div className="mt-8"><AdSlot placement="tool-result" config={ads}/></div>}
                        {supporting && <section className="mt-10">{supporting}</section>}
                        {related && <section className="mt-10">{related}</section>}
                    </div>
                </div>
            </form> : <>
                <SiteContainer>
                    <AdSlot placement="tool-top" config={ads}/>
                </SiteContainer>

                <div className="bg-(--background)">
                    <SiteContainer className="py-6 sm:py-8">
                        {children}
                    </SiteContainer>
                </div>

                <SiteContainer className="pb-10">
                    {trailing}
                </SiteContainer>
            </>}
        </main>
        {feedbackToolId && <ToolFeedbackWidget toolId={feedbackToolId}/>}
    </>;
}
