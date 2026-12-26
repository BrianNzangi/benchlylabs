import {Link} from '@inertiajs/react';
import type {FormEventHandler, PropsWithChildren, ReactNode} from 'react';
import {AdSlot} from '@/components/ads/ad-slot';
import {SiteContainer} from '@/components/layout/site-container';
import {ThemeToggle} from '@/components/theme-toggle';
import {ToolAppsRail} from '@/components/tools/tool-apps-rail';
import {ToolFeedbackWidget} from '@/components/tools/tool-feedback-widget';
import {PrivacyNotice} from '@/components/tools/privacy-notice';
import {ToolToolbar} from '@/components/tools/tool-toolbar';
import {ToolWorkbenchProvider} from '@/components/tools/tool-workbench-context';
import type {CurrentToolApp} from '@/hooks/use-tool-apps';
import {cn} from '@/lib/utils';
import type {AdConfig} from '@/types';

type Props = PropsWithChildren<{
    title: string;
    description: string;
    ads: AdConfig;
    app?: CurrentToolApp;
    actions?: ReactNode;
    toolbar?: ReactNode;
    sidebar?: ReactNode;
    hideAd?: boolean;
    workspaceHeader?: ReactNode;
    feedbackToolId?: string;
    formId?: string;
    onSubmit?: FormEventHandler<HTMLFormElement>;
    privacyTtlMinutes: number;
    privacyNote?: ReactNode;
    toolbarScroll?: boolean;
}>;

export function ToolWorkbench({title, description, ads, app, actions, toolbar, sidebar, hideAd = false, workspaceHeader, feedbackToolId, formId, onSubmit, privacyTtlMinutes, privacyNote, toolbarScroll = true, children}: Props) {
    const trailing = <div className="mt-5"><PrivacyNotice ttlMinutes={privacyTtlMinutes} note={privacyNote}/></div>;
    const showAppsRail = Boolean(sidebar && app);

    return <ToolWorkbenchProvider value={{ads, showTopAd: !hideAd && Boolean(sidebar)}}>
        <header className="sticky top-0 z-30">
            <div className="border-b border-brand-secondary bg-brand-secondary">
                <div className="grid h-12 grid-cols-[1fr_auto_1fr] items-center gap-3 px-4 sm:px-6">
                    <Link href="/" aria-label="Benchly Labs home" className="shrink-0 justify-self-start focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
                        <img src="/brand/benchly-labs-logo-tools.png" alt="Benchly Labs" className="h-5 w-auto sm:h-6"/>
                    </Link>
                    <div className="min-w-0 text-center">
                        <h1 className="truncate text-sm font-semibold text-white">{title}</h1>
                        <p className="sr-only">{description}</p>
                    </div>
                    <div className="flex items-center gap-1 justify-self-end">
                        {actions}
                        <ThemeToggle className="text-white hover:bg-white/10 hover:text-white"/>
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
            {sidebar ? <form id={formId} onSubmit={onSubmit} className={cn('lg:grid', showAppsRail ? 'lg:grid-cols-[80px_300px_minmax(0,1fr)] xl:grid-cols-[80px_320px_minmax(0,1fr)]' : 'lg:grid-cols-[300px_minmax(0,1fr)] xl:grid-cols-[320px_minmax(0,1fr)]')}>
                {showAppsRail && <ToolAppsRail currentApp={app}/>}
                {sidebar}
                <div className="min-w-0 bg-(--background)">
                    <div className="mx-auto flex min-h-[calc(100vh-3rem)] w-full max-w-[1440px] flex-col px-4 py-6 sm:px-6 lg:px-8 xl:px-10">
                        {workspaceHeader}
                        {!hideAd && workspaceHeader && <div className="-mt-4"><AdSlot placement="tool-top" config={ads}/></div>}
                        {children}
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
    </ToolWorkbenchProvider>;
}
