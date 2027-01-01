import {Link, usePage} from '@inertiajs/react';
import {useCallback, useEffect, useRef, useState, type FormEventHandler, type PropsWithChildren, type ReactNode} from 'react';
import {AdSlot} from '@/components/ads/ad-slot';
import {SiteContainer} from '@/components/layout/site-container';
import {SidebarLeft, X} from '@/components/icons';
import {ThemeToggle} from '@/components/theme-toggle';
import {ToolAppsRail} from '@/components/tools/tool-apps-rail';
import {ToolAppsSidebar} from '@/components/tools/tool-apps-sidebar';
import {ToolAppsWorkspace} from '@/components/tools/tool-apps-workspace';
import type {ToolGroup} from '@/components/tools/tool-catalog';
import {ToolFeedbackWidget} from '@/components/tools/tool-feedback-widget';
import {PrivacyNotice} from '@/components/tools/privacy-notice';
import {ToolToolbar} from '@/components/tools/tool-toolbar';
import {ToolWorkbenchProvider} from '@/components/tools/tool-workbench-context';
import {useToolApps, type CurrentToolApp} from '@/hooks/use-tool-apps';
import type {FileActionManifest} from '@/lib/file-router';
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
    const appGroups = usePage<{appGroups?: ToolGroup[]}>().props.appGroups ?? [];
    const appCategories = usePage<{appCategories?: ToolGroup[]}>().props.appCategories ?? [];
    const fileActionManifest = usePage<{fileActionManifest?: FileActionManifest}>().props.fileActionManifest ?? {};
    const {apps, togglePin, removeApp} = useToolApps(showAppsRail ? app : null, appGroups.flatMap(group => group.tools));
    const [appsOpen, setAppsOpen] = useState(false);
    const [appsSidebarOpen, setAppsSidebarOpen] = useState(false);
    const [toolSidebarOpen, setToolSidebarOpen] = useState(false);
    const [appsQuery, setAppsQuery] = useState('');
    const [activeAppGroup, setActiveAppGroup] = useState<string | null>(null);
    const toolPageUrl = useRef<string | null>(null);
    const closeApps = useCallback(() => {
        if (typeof window !== 'undefined' && window.location.pathname === '/workspace' && toolPageUrl.current) {
            window.history.replaceState(window.history.state, '', toolPageUrl.current);
            toolPageUrl.current = null;
        }

        setAppsOpen(false);
        setAppsSidebarOpen(false);
        setAppsQuery('');
        setActiveAppGroup(null);
    }, []);
    const toggleApps = useCallback(() => {
        if (appsOpen) {
            closeApps();

            return;
        }

        if (typeof window !== 'undefined' && window.location.pathname !== '/workspace') {
            toolPageUrl.current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
            window.history.replaceState(window.history.state, '', '/workspace');
        }

        setAppsSidebarOpen(true);
        setAppsOpen(true);
    }, [appsOpen, closeApps]);
    const toggleAppsSidebar = useCallback(() => {
        if (appsOpen && typeof window !== 'undefined' && window.matchMedia('(max-width: 1023px)').matches) {
            setAppsSidebarOpen(open => !open);

            return;
        }

        toggleApps();
    }, [appsOpen, toggleApps]);
    const sidebarVisible = appsOpen && showAppsRail ? appsSidebarOpen : toolSidebarOpen;
    const togglePrimarySidebar = useCallback(() => {
        if (appsOpen && showAppsRail) {
            toggleAppsSidebar();

            return;
        }

        if (!sidebar && showAppsRail) {
            toggleApps();

            return;
        }

        setToolSidebarOpen(open => !open);
    }, [appsOpen, showAppsRail, sidebar, toggleApps, toggleAppsSidebar]);

    useEffect(() => {
        if (window.matchMedia('(min-width: 1024px)').matches) {
            setToolSidebarOpen(true);
        }
    }, []);

    useEffect(() => {
        if (!appsSidebarOpen && !toolSidebarOpen) {
            return;
        }

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape' && window.matchMedia('(max-width: 1023px)').matches) {
                setAppsSidebarOpen(false);
                setToolSidebarOpen(false);
            }
        };

        document.addEventListener('keydown', onKeyDown);

        return () => document.removeEventListener('keydown', onKeyDown);
    }, [appsSidebarOpen, toolSidebarOpen]);

    useEffect(() => {
        if (appsOpen && typeof window !== 'undefined') {
            window.scrollTo({top: 0});
        }
    }, [appsOpen]);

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
                        {(showAppsRail || sidebar) && <button
                            type="button"
                            onClick={togglePrimarySidebar}
                            aria-label={sidebarVisible ? 'Hide sidebar' : 'Show sidebar'}
                            title={sidebarVisible ? 'Hide sidebar' : 'Show sidebar'}
                            aria-expanded={sidebarVisible}
                            aria-controls={appsOpen && showAppsRail ? 'tool-apps-sidebar' : 'tool-sidebar'}
                            className="grid size-10 place-items-center rounded-md text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                        >
                            <SidebarLeft aria-hidden="true" size={19}/>
                        </button>}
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
            {sidebar ? <form id={formId} onSubmit={onSubmit} className={cn('lg:grid', showAppsRail ? (appsOpen || toolSidebarOpen ? 'lg:grid-cols-[80px_300px_minmax(0,1fr)] xl:grid-cols-[80px_320px_minmax(0,1fr)]' : 'lg:grid-cols-[80px_minmax(0,1fr)]') : (toolSidebarOpen ? 'lg:grid-cols-[300px_minmax(0,1fr)] xl:grid-cols-[320px_minmax(0,1fr)]' : 'lg:grid-cols-[minmax(0,1fr)]'))}>
                {showAppsRail && <ToolAppsRail currentApp={app} apps={apps} appsOpen={appsOpen} onToggleApps={toggleApps} onCloseApps={closeApps} onTogglePin={togglePin} onRemove={removeApp}/>}
                {appsOpen && showAppsRail && appsSidebarOpen && <div aria-hidden="true" onClick={() => setAppsSidebarOpen(false)} className="fixed inset-0 top-12 z-40 bg-slate-950/45 lg:hidden"/>}
                {appsOpen && showAppsRail ? <ToolAppsSidebar
                    drawer
                    className={cn(!appsSidebarOpen && 'max-lg:hidden')}
                    currentApp={app}
                    apps={apps}
                    groups={appGroups}
                    categories={appCategories}
                    query={appsQuery}
                    activeGroup={activeAppGroup}
                    onQueryChange={setAppsQuery}
                    onSelectGroup={setActiveAppGroup}
                    onTogglePin={togglePin}
                    onRemove={removeApp}
                    onClose={closeApps}
                    onRequestClose={() => setAppsSidebarOpen(false)}
                /> : toolSidebarOpen && <>
                    <div aria-hidden="true" onClick={() => setToolSidebarOpen(false)} className="fixed inset-0 top-12 z-40 bg-slate-950/45 lg:hidden"/>
                    <div className="fixed bottom-0 left-0 top-12 z-50 w-[min(340px,88vw)] shadow-2xl [&>aside]:h-full [&>aside]:border-b-0 [&>aside]:border-r [&>aside>div:first-child]:pr-12 lg:static lg:bottom-auto lg:left-auto lg:top-auto lg:z-auto lg:w-auto lg:shadow-none lg:[&>aside]:h-[calc(100vh-3rem)] lg:[&>aside>div:first-child]:pr-4">
                        {sidebar}
                        <button
                            type="button"
                            onClick={() => setToolSidebarOpen(false)}
                            aria-label="Close tool sidebar"
                            className="absolute right-3 top-3 z-10 grid size-8 place-items-center rounded-lg text-slate-500 transition-colors hover:bg-brand-soft hover:text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary lg:hidden"
                        >
                            <X aria-hidden="true" size={16}/>
                        </button>
                    </div>
                </>}
                <div className="min-w-0 bg-workspace">
                    <div className={cn('mx-auto flex min-h-[calc(100vh-3rem)] w-full max-w-[1440px] flex-col px-4 py-6 sm:px-6 lg:px-8 xl:px-10', appsOpen && showAppsRail && 'hidden')}>
                        {workspaceHeader}
                        {!hideAd && workspaceHeader && <div className="-mt-4 empty:hidden"><AdSlot placement="tool-top" config={ads}/></div>}
                        {children}
                    </div>
                    {appsOpen && showAppsRail && <ToolAppsWorkspace
                        groups={appGroups}
                        manifest={fileActionManifest}
                        ads={ads}
                        currentAppId={app?.id}
                        query={appsQuery}
                        activeGroup={activeAppGroup}
                        onQueryChange={setAppsQuery}
                        onSelectGroup={setActiveAppGroup}
                        onClose={closeApps}
                    />}
                </div>
            </form> : <>
                <SiteContainer>
                    <AdSlot placement="tool-top" config={ads}/>
                </SiteContainer>

                <div className="bg-workspace">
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
