import {useCallback, useEffect, useRef, useState} from 'react';

export const TOOL_APPS_STORAGE_KEY = 'benchly.tool-apps.v1';

export type ToolApp = {
    id: string;
    name: string;
    route: string;
    icon: string;
    pinned: boolean;
};

export type CurrentToolApp = Omit<ToolApp, 'pinned'>;

function loadApps(): ToolApp[] {
    if (typeof window === 'undefined') {
        return [];
    }

    try {
        const raw = window.localStorage.getItem(TOOL_APPS_STORAGE_KEY);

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
            apps.push({id: app.id as string, name: app.name as string, route: app.route as string, icon: app.icon as string, pinned: app.pinned as boolean});
        }

        return apps;
    } catch {
        return [];
    }
}

function normalizeApp(app: CurrentToolApp): CurrentToolApp {
    return {id: app.id, name: app.name, route: app.route, icon: app.icon};
}

function registerApp(apps: ToolApp[], currentApp: CurrentToolApp): ToolApp[] {
    const app = normalizeApp(currentApp);
    const index = apps.findIndex(item => item.id === app.id);

    if (index === -1) {
        return [...apps, {...app, pinned: false}];
    }

    const existing = apps[index];

    if (existing.name === app.name && existing.route === app.route && existing.icon === app.icon) {
        return apps;
    }

    const next = [...apps];
    next[index] = {...existing, ...app};

    return next;
}

export function useToolApps(currentApp?: CurrentToolApp | null) {
    const [apps, setApps] = useState<ToolApp[]>([]);
    const appsRef = useRef<ToolApp[]>([]);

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
    }, [currentApp?.id, currentApp?.name, currentApp?.route, currentApp?.icon, writeApps]);

    const togglePin = useCallback((id: string) => {
        writeApps(appsRef.current.map(app => app.id === id ? {...app, pinned: !app.pinned} : app));
    }, [writeApps]);

    const removeApp = useCallback((id: string) => {
        writeApps(appsRef.current.filter(app => app.id !== id));
    }, [writeApps]);

    const orderedApps = [...apps].sort((first, second) => Number(second.pinned) - Number(first.pinned));

    return {
        apps: orderedApps,
        togglePin,
        removeApp,
    };
}
