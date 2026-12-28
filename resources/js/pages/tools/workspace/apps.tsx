import {Link} from '@inertiajs/react';
import {useCallback, useState} from 'react';
import {SeoHead} from '@/components/seo-head';
import {ThemeToggle} from '@/components/theme-toggle';
import {ToolAppsRail} from '@/components/tools/tool-apps-rail';
import {ToolAppsSidebar} from '@/components/tools/tool-apps-sidebar';
import {ToolAppsWorkspace} from '@/components/tools/tool-apps-workspace';
import type {ToolGroup} from '@/components/tools/tool-catalog';
import {useToolApps} from '@/hooks/use-tool-apps';
import {AppLayout} from '@/layouts/app-layout';
import type {FileActionManifest} from '@/lib/file-router';
import type {AdConfig, Seo} from '@/types';

type Props = {
    groups: ToolGroup[];
    categories: ToolGroup[];
    fileActionManifest: FileActionManifest;
    ads: AdConfig;
    seo: Seo;
};

export default function WorkspaceApps({groups, categories, fileActionManifest, ads, seo}: Props) {
    const {apps, togglePin, removeApp} = useToolApps(null, groups.flatMap(group => group.tools));
    const [query, setQuery] = useState('');
    const [activeGroup, setActiveGroup] = useState<string | null>(null);
    const noop = useCallback(() => {}, []);

    return <AppLayout showHeader={false} showFooter={false}>
        <SeoHead seo={seo}/>
        <header className="sticky top-0 z-30 border-b border-brand-secondary bg-brand-secondary">
            <div className="grid h-12 grid-cols-[1fr_auto_1fr] items-center gap-3 px-4 sm:px-6">
                <Link href="/" aria-label="Benchly Labs home" className="shrink-0 justify-self-start focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
                    <img src="/brand/benchly-labs-logo-tools.png" alt="Benchly Labs" className="h-5 w-auto sm:h-6"/>
                </Link>
                <div className="min-w-0 text-center">
                    <h1 className="truncate text-sm font-semibold text-white">Apps</h1>
                    <p className="sr-only">Browse and open PDF and document apps.</p>
                </div>
                <div className="flex items-center justify-self-end">
                    <ThemeToggle className="text-white hover:bg-white/10 hover:text-white"/>
                </div>
            </div>
        </header>

        <main data-tool-apps-page>
            <div className="lg:grid lg:grid-cols-[80px_300px_minmax(0,1fr)] xl:grid-cols-[80px_320px_minmax(0,1fr)]">
                <ToolAppsRail
                    currentApp={null}
                    apps={apps}
                    appsOpen
                    onToggleApps={noop}
                    onCloseApps={noop}
                    onTogglePin={togglePin}
                    onRemove={removeApp}
                />
                <ToolAppsSidebar
                    currentApp={null}
                    apps={apps}
                    groups={groups}
                    categories={categories}
                    query={query}
                    activeGroup={activeGroup}
                    onQueryChange={setQuery}
                    onSelectGroup={setActiveGroup}
                    onTogglePin={togglePin}
                    onRemove={removeApp}
                    onClose={noop}
                />
                <div className="min-w-0 bg-(--background)">
                    <ToolAppsWorkspace
                        groups={groups}
                        manifest={fileActionManifest}
                        ads={ads}
                        query={query}
                        activeGroup={activeGroup}
                        onQueryChange={setQuery}
                        onSelectGroup={setActiveGroup}
                        onClose={noop}
                    />
                </div>
            </div>
        </main>
    </AppLayout>;
}
