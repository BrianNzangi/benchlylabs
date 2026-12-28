export const HELVETICA_WIDTHS: Record<string, number> = {
    ' ': 278, '!': 278, '"': 355, '#': 556, '$': 556, '%': 889, '&': 667, "'": 191,
    '(': 333, ')': 333, '*': 389, '+': 584, ',': 278, '-': 333, '.': 278, '/': 278,
    ...Object.fromEntries(Array.from({length: 10}, (_, index) => [String(index), 556])),
    ':': 278, ';': 278, '<': 584, '=': 584, '>': 584, '?': 556, '@': 1015,
    A: 667, B: 667, C: 722, D: 722, E: 667, F: 611, G: 778, H: 722,
    I: 278, J: 500, K: 667, L: 556, M: 833, N: 722, O: 778, P: 667,
    Q: 778, R: 722, S: 667, T: 611, U: 722, V: 667, W: 944, X: 667,
    Y: 667, Z: 611, '[': 278, '\\': 278, ']': 278, '^': 469, _: 556, '`': 333,
    a: 556, b: 556, c: 500, d: 556, e: 556, f: 278, g: 556, h: 556,
    i: 222, j: 222, k: 500, l: 222, m: 833, n: 556, o: 556, p: 556,
    q: 556, r: 333, s: 500, t: 278, u: 556, v: 500, w: 722, x: 500,
    y: 500, z: 500, '{': 334, '|': 260, '}': 334, '~': 584,
};

const FALLBACK_WIDTH = 556;

export const WINANSI_PATTERN = /^[\u0020-\u007E\u00A0-\u00FF\u2013\u2014\u2018\u2019\u201A\u201C\u201D\u201E\u2020\u2021\u2022\u2026\u2030\u2039\u203A\u20AC\u2122\n\t]+$/u;

import fontMetrics from './pdf-font-metrics.json';

export const EXTENDED_LATIN_PATTERN = /^[\u0020-\u007E\u00A0-\u024F\u2013\u2014\u2018\u2019\u201A\u201C\u201D\u201E\u2020\u2021\u2022\u2026\u2030\u2039\u203A\u20AC\u2122\n\t]+$/u;

type FontMetrics = Record<string, Record<string, Record<string, number>>>;
const embeddedMetrics = fontMetrics as FontMetrics;

export function fontStyleKey(bold: boolean, italic: boolean): string {
    return bold && italic ? 'bold_italic' : bold ? 'bold' : italic ? 'italic' : 'regular';
}

export function textWidth(text: string, fontSize: number, fontFamily = 'helvetica', bold = false, italic = false): number {
    const familyMetrics = fontFamily !== 'helvetica' ? embeddedMetrics[fontFamily]?.[fontStyleKey(bold, italic)] : undefined;
    let total = 0;
    for (const character of text) {
        if (familyMetrics?.[character] != null) {
            total += familyMetrics[character];
            continue;
        }
        if (character === '\t') {
            total += (HELVETICA_WIDTHS[' '] ?? FALLBACK_WIDTH) * 4;
            continue;
        }

        let width = HELVETICA_WIDTHS[character];
        if (width == null) {
            const base = character.normalize('NFKD')[0] ?? '';
            width = HELVETICA_WIDTHS[base] ?? FALLBACK_WIDTH;
        }
        total += width;
    }

    return (total * fontSize) / 1000;
}

export function wrapText(text: string, fontSize: number, maxWidth: number): string[] {
    const lines: string[] = [];
    const safeWidth = Math.max(1, maxWidth);

    for (const paragraph of text.split('\n')) {
        if (paragraph === '') {
            lines.push('');
            continue;
        }

        let current = '';
        for (const originalWord of paragraph.split(' ')) {
            let word = originalWord;
            const candidate = current === '' ? word : `${current} ${word}`;
            if (textWidth(candidate, fontSize) <= safeWidth) {
                current = candidate;
                continue;
            }

            if (current !== '') {
                lines.push(current);
            }

            while (textWidth(word, fontSize) > safeWidth && word.length > 1) {
                let cut = Math.max(1, Math.floor((word.length * safeWidth) / Math.max(textWidth(word, fontSize), 1)));
                while (cut > 1 && textWidth(word.slice(0, cut), fontSize) > safeWidth) {
                    cut--;
                }
                lines.push(word.slice(0, cut));
                word = word.slice(cut);
            }

            current = word;
        }

        if (current !== '' || lines.length === 0 || lines[lines.length - 1] !== '') {
            lines.push(current);
        }
    }

    return lines;
}
