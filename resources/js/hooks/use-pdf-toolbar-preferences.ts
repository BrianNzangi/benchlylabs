import {useCallback, useEffect, useRef, useState} from 'react';

export const PDF_TOOLBAR_STORAGE_KEY = 'benchly.create-pdf.toolbar.v1';
export const PDF_TOOLBAR_PROMOTION_THRESHOLD = 3;

export type PdfToolbarPreferences = {
    usage: Record<string, number>;
    pinned: string[];
    suppressed: string[];
};

const empty: PdfToolbarPreferences = {usage: {}, pinned: [], suppressed: []};

function load(): PdfToolbarPreferences {
    if (typeof window === 'undefined') {
        return empty;
    }

    try {
        const raw = window.localStorage.getItem(PDF_TOOLBAR_STORAGE_KEY);
        if (!raw) {
            return empty;
        }

        const parsed = JSON.parse(raw) as Partial<PdfToolbarPreferences>;
        const usage = parsed.usage && typeof parsed.usage === 'object'
            ? Object.fromEntries(Object.entries(parsed.usage).filter(([, value]) => typeof value === 'number' && Number.isFinite(value) && value > 0).map(([key, value]) => [key, Math.min(999, Math.floor(value as number))]))
            : {};

        return {
            usage,
            pinned: Array.isArray(parsed.pinned) ? parsed.pinned.filter((value): value is string => typeof value === 'string') : [],
            suppressed: Array.isArray(parsed.suppressed) ? parsed.suppressed.filter((value): value is string => typeof value === 'string') : [],
        };
    } catch {
        return empty;
    }
}

export function usePdfToolbarPreferences() {
    const [preferences, setPreferences] = useState<PdfToolbarPreferences>(load);
    const preferencesRef = useRef(preferences);

    useEffect(() => {
        preferencesRef.current = preferences;
    }, [preferences]);

    const write = useCallback((next: PdfToolbarPreferences) => {
        preferencesRef.current = next;
        setPreferences(next);

        try {
            window.localStorage.setItem(PDF_TOOLBAR_STORAGE_KEY, JSON.stringify(next));
        } catch {
            // Toolbar preferences are best effort.
        }
    }, []);

    const recordUsage = useCallback((tool: string) => {
        const current = preferencesRef.current;
        const nextCount = Math.min(999, (current.usage[tool] ?? 0) + 1);
        write({...current, usage: {...current.usage, [tool]: nextCount}});
    }, [write]);

    const togglePin = useCallback((tool: string) => {
        const current = preferencesRef.current;
        const pinned = current.pinned.includes(tool);

        write({
            ...current,
            pinned: pinned ? current.pinned.filter(value => value !== tool) : [...current.pinned, tool],
            suppressed: pinned ? Array.from(new Set([...current.suppressed, tool])) : current.suppressed.filter(value => value !== tool),
        });
    }, [write]);

    const suppressTool = useCallback((tool: string) => {
        const current = preferencesRef.current;

        write({
            ...current,
            pinned: current.pinned.filter(value => value !== tool),
            suppressed: Array.from(new Set([...current.suppressed, tool])),
        });
    }, [write]);

    return {
        preferences,
        recordUsage,
        togglePin,
        suppressTool,
        isPinned: (tool: string) => preferences.pinned.includes(tool),
        isSuppressed: (tool: string) => preferences.suppressed.includes(tool),
    };
}
