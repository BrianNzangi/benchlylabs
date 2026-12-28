export const appTones = [
    'bg-brand-soft text-brand-ink',
    'bg-emerald-50 text-emerald-700',
    'bg-amber-50 text-amber-700',
    'bg-[#FFF1E6] text-[#EA580C] dark:bg-[#3A2620] dark:text-[#FDBA74]',
    'bg-[#F1EAFE] text-[#7C3AED] dark:bg-[#2B2140] dark:text-[#C4B5FD]',
    'bg-[#FFE8EE] text-[#E11D48] dark:bg-[#3B2029] dark:text-[#FDA4AF]',
];

export const appGroupIcons: Record<string, string> = {
    convert: 'Repeat2',
    edit: 'RotateCw',
    optimize: 'Minimize2',
    security: 'ShieldCheck',
    extract: 'FileOutput',
    pdf: 'Files',
    documents: 'FileText',
};

const groupAccentColors = [
    'bg-amber-500',
    'bg-emerald-500',
    'bg-violet-500',
    'bg-rose-500',
    'bg-orange-500',
    'bg-sky-500',
];

function hashKey(key: string): number {
    let hash = 0;

    for (let index = 0; index < key.length; index += 1) {
        hash = (hash * 31 + key.charCodeAt(index)) >>> 0;
    }

    return hash;
}

export function appToneFor(key: string): string {
    return appTones[hashKey(key) % appTones.length];
}

export function appGroupAccents(key: string): [string, string] {
    const hash = hashKey(key);

    return [groupAccentColors[hash % groupAccentColors.length], groupAccentColors[(hash + 3) % groupAccentColors.length]];
}
