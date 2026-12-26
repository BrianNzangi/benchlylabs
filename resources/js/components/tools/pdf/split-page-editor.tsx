import {Scissors} from '@/components/icons';
import {SplitPageCard} from '@/components/tools/pdf/split-page-card';
import {cn} from '@/lib/utils';
import {Fragment} from 'react';

type Props = {
    file: File | null;
    parts: number[][];
    selectedPages: number[];
    disabled: boolean;
    cardWidth: number;
    onSelect: (page: number) => void;
    onRemove: (page: number) => void;
    onToggleCut: (boundary: number) => void;
};

export function SplitPageEditor({file, parts, selectedPages, disabled, cardWidth, onSelect, onRemove, onToggleCut}: Props) {
    const entries = parts.flatMap((part, partIndex) => part.map((page, indexInPart) => ({page, partIndex, indexInPart})));
    const canDelete = entries.length > 1;

    return <ol aria-label="Split parts" className="flex items-stretch overflow-x-auto px-1 pb-4 pt-4">
        {entries.map((entry, index) => {
            const next = entries[index + 1];
            const cutActive = next ? next.partIndex !== entry.partIndex : false;

            return <Fragment key={entry.page}>
                <SplitPageCard
                    file={file}
                    pageNumber={entry.page}
                    position={index + 1}
                    partNumber={entry.partIndex + 1}
                    selected={selectedPages.includes(entry.page)}
                    disabled={disabled}
                    canDelete={canDelete}
                    cardWidth={cardWidth}
                    onSelect={() => onSelect(entry.page)}
                    onRemove={() => onRemove(entry.page)}
                />
                {next && <li className="relative flex w-9 shrink-0 items-center justify-center">
                    <span aria-hidden="true" className={cn(
                        'absolute inset-y-1 left-1/2 -translate-x-1/2',
                        cutActive ? 'border-l-2 border-brand-secondary' : 'border-l border-dashed border-slate-300',
                    )}/>
                    <button
                        type="button"
                        disabled={disabled}
                        onClick={() => onToggleCut(index)}
                        aria-label={cutActive ? `Remove cut between page ${entry.page} and page ${next.page}` : `Add cut between page ${entry.page} and page ${next.page}`}
                        aria-pressed={cutActive}
                        title={cutActive ? 'Remove cut' : 'Add cut here'}
                        className={cn(
                            'relative z-10 grid size-8 place-items-center rounded-full border shadow-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:pointer-events-none disabled:opacity-40',
                            cutActive
                                ? 'border-brand-secondary bg-brand-secondary text-white hover:bg-brand-primary'
                                : 'border-slate-200 bg-white text-slate-500 hover:border-brand-secondary hover:text-brand-secondary',
                        )}
                    >
                        <Scissors aria-hidden="true" size={15} strokeWidth={2}/>
                    </button>
                </li>}
            </Fragment>;
        })}
    </ol>;
}
