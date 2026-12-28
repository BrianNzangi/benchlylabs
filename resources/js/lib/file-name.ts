export function fileStem(name: string | null | undefined, fallback = 'document'): string {
    const raw = (name ?? '').trim().replace(/^.*[\\/]/, '');
    if (raw === '') {
        return fallback;
    }

    return raw.replace(/\.[^.]+$/, '') || fallback;
}
