type Props = {
    orientation: 'horizontal' | 'vertical';
    length: number;
    scale: number;
};

const STEP = 18; // quarter inch in PDF points

export function CreatePdfRuler({orientation, length, scale}: Props) {
    const horizontal = orientation === 'horizontal';
    const ticks = Array.from({length: Math.floor(length / STEP) + 1}, (_, index) => index);
    const center = (length / 2) * scale;

    return <div
        aria-hidden="true"
        data-ruler={orientation}
        className={`relative select-none bg-slate-50 ${horizontal ? 'h-5 border-b' : 'w-5 border-r'} border-slate-200`}
        style={horizontal ? {width: length * scale} : {height: length * scale}}
    >
        {ticks.map(index => {
            const position = index * STEP * scale;
            const major = index % 4 === 0;

            return <span
                key={`tick-${index}`}
                className={`absolute bg-slate-400 ${horizontal ? 'bottom-0 w-px' : 'right-0 h-px'}`}
                style={horizontal
                    ? {left: position, height: major ? 9 : 4}
                    : {top: position, width: major ? 9 : 4}}
            />;
        })}

        {ticks.filter(index => index % (scale < 0.55 ? 8 : 4) === 0).map(index => {
            const position = index * STEP * scale;
            const label = `${index / 4}"`;

            return <span
                key={`label-${index}`}
                className={`absolute text-[8px] font-medium leading-none text-slate-400 ${horizontal ? 'top-0.5' : 'left-0.5'}`}
                style={horizontal ? {left: position + 2} : {top: position + 1}}
            >
                {label}
            </span>;
        })}

        <span
            className={`absolute bg-brand-secondary/60 ${horizontal ? 'bottom-0 w-px' : 'right-0 h-px'}`}
            style={horizontal ? {left: center, height: 9} : {top: center, width: 9}}
        />

        <span className={`absolute text-[8px] font-bold uppercase tracking-wide text-slate-400 ${horizontal ? 'right-1 top-0.5' : 'bottom-1 left-0.5'}`}>in</span>
    </div>;
}
