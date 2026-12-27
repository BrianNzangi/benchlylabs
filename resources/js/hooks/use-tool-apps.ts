import {useCallback, useEffect, useRef, useState} from 'react';

export const TOOL_APPS_STORAGE_KEY = 'benchly.tool-apps.v2';

export type ToolApp = {
    id: string;
    name: string;
    route: string;
    icon: string;
    iconUrl: string | null;
    iconBackground: string;
    pinned: boolean;
};

export type CurrentToolApp = {
    id: string;
    name: string;
    route: string;
    icon: string;
    iconUrl?: string | null;
    iconBackground?: string;
};

function loadApps(): ToolApp[] {
    if (typeof window === 'undefined') {
        return [];
    }

    try {
        const raw = window.localStorage.getItem(TOOL_APPS_STORAGE_KEY) ?? window.localStorage.getItem('benchly.tool-apps.v1');

        if (!raw) {
            return [];
        }

        const parsed: unknown = JSON.parse(raw);

        if (!Array.isArray(parsed)) {
            return [];
        }

        const seen = new Set<string>();
        const apps: ToolApp[] = [];

        for (const value of parsed) {
            if (!value || typeof value !== 'object') {
                continue;
            }

            const app = value as Partial<ToolApp>;
            const valid = typeof app.id === 'string'
                && app.id.length > 0
                && typeof app.name === 'string'
                && typeof app.route === 'string'
                && app.route.startsWith('/')
                && typeof app.icon === 'string'
                && typeof app.pinned === 'boolean';

            if (!valid || seen.has(app.id as string)) {
                continue;
            }

            seen.add(app.id as string);
            apps.push({
                id: app.id as string,
                name: app.name as string,
                route: app.route as string,
                icon: app.icon as string,
                iconUrl: typeof app.iconUrl === 'string' ? app.iconUrl : null,
                iconBackground: typeof app.iconBackground === 'string' && /^#[0-9a-f]{6}$/i.test(app.iconBackground) ? app.iconBackground : '#3B82F6',
                pinned: app.pinned as boolean,
            });
        }

        return apps;
    } catch {
        return [];
    }
}

function normalizeApp(app: CurrentToolApp): Omit<ToolApp, 'pinned'> {
    return {
        id: app.id,
        name: app.name,
        route: app.route,
        icon: app.icon,
        iconUrl: app.iconUrl ?? null,
        iconBackground: app.iconBackground ?? '#3B82F6',
    };
}

function registerApp(apps: ToolApp[], currentApp: CurrentToolApp): ToolApp[] {
    const app = normalizeApp(currentApp);
    const index = apps.findIndex(item => item.id === app.id);

    if (index === -1) {
        return [...apps, {...app, pinned: false}];
    }

    const existing = apps[index];

    if (existing.name === app.name
        && existing.route === app.route
        && existing.icon === app.icon
        && existing.iconUrl === app.iconUrl
        && existing.iconBackground === app.iconBackground) {
        return apps;
    }

    const next = [...apps];
    next[index] = {...existing, ...app};

    return next;
}

export function useToolApps(currentApp?: CurrentToolApp | null, catalog: CurrentToolApp[] = []) {
    const [apps, setApps] = useState<ToolApp[]>([]);
    const appsRef = useRef<ToolApp[]>([]);
    const catalogById = new Map(catalog.map(tool => [tool.id, tool]));

    const writeApps = useCallback((next: ToolApp[]) => {
        appsRef.current = next;
        setApps(next);

        if (typeof window === 'undefined') {
            return;
        }

        try {
            window.localStorage.setItem(TOOL_APPS_STORAGE_KEY, JSON.stringify(next));
        } catch {
            // App shortcuts are best effort.
        }
    }, []);

    useEffect(() => {
        const stored = loadApps();

        if (!currentApp) {
            appsRef.current = stored;
            setApps(stored);

            return;
        }

        writeApps(registerApp(stored, currentApp));
    }, [currentApp?.id, currentApp?.name, currentApp?.route, currentApp?.icon, currentApp?.iconUrl, currentApp?.iconBackground, writeApps]);

    const togglePin = useCallback((id: string) => {
        writeApps(appsRef.current.map(app => app.id === id ? {...app, pinned: !app.pinned} : app));
    }, [writeApps]);

    const removeApp = useCallback((id: string) => {
        writeApps(appsRef.current.filter(app => app.id !== id));
    }, [writeApps]);

    const orderedApps = apps
        .map(app => {
            const fresh = catalogById.get(app.id);

            return fresh
                ? {
                    ...app,
                    name: fresh.name,
                    route: fresh.route,
                    icon: fresh.icon,
                    iconUrl: fresh.iconUrl ?? null,
                    iconBackground: fresh.iconBackground ?? '#3B82F6',
                }
                : app;
        })
        .sort((first, second) => Number(second.pinned) - Number(first.pinned));

    return {
        apps: orderedApps,
        togglePin,
        removeApp,
    };
}
