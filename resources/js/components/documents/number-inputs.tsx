import {useEffect, useState} from 'react';
import {Input} from '@/components/ui/input';
import {currencyInfo} from '@/lib/documents/currency';
import {
    formatMoneyInput,
    formatQuantityInput,
    formatRateInput,
    parseMoneyInput,
    parseQuantityInput,
    parseRateInput,
} from '@/lib/documents/input';
import type {CurrencyCode} from '@/lib/documents/types';
import {cn} from '@/lib/utils';

type MoneyInputProps = {
    id?: string;
    valueMinor: number;
    currency: CurrencyCode;
    onChange: (value: number) => void;
    disabled?: boolean;
    ariaLabel: string;
    className?: string;
};

export function MoneyInput({id, valueMinor, currency, onChange, disabled = false, ariaLabel, className}: MoneyInputProps) {
    const exponent = currencyInfo(currency).exponent;
    const formatted = formatMoneyInput(valueMinor, exponent);
    const [text, setText] = useState(formatted);
    const [focused, setFocused] = useState(false);

    useEffect(() => {
        if (!focused) {
            setText(formatted);
        }
    }, [formatted, focused]);

    return <Input
        id={id}
        aria-label={ariaLabel}
        inputMode="decimal"
        value={text}
        disabled={disabled}
        className={className}
        onFocus={() => setFocused(true)}
        onChange={event => {
            setText(event.target.value);
            const parsed = parseMoneyInput(event.target.value, exponent);
            if (parsed !== null) {
                onChange(parsed);
            }
        }}
        onBlur={() => {
            setFocused(false);
            setText(formatted);
        }}
    />;
}

type QuantityInputProps = {
    id?: string;
    valueMilli: number;
    onChange: (value: number) => void;
    ariaLabel: string;
    className?: string;
};

export function QuantityInput({id, valueMilli, onChange, ariaLabel, className}: QuantityInputProps) {
    const formatted = formatQuantityInput(valueMilli);
    const [text, setText] = useState(formatted);
    const [focused, setFocused] = useState(false);

    useEffect(() => {
        if (!focused) {
            setText(formatted);
        }
    }, [formatted, focused]);

    return <Input
        id={id}
        aria-label={ariaLabel}
        inputMode="decimal"
        value={text}
        className={className}
        onFocus={() => setFocused(true)}
        onChange={event => {
            setText(event.target.value);
            const parsed = parseQuantityInput(event.target.value);
            if (parsed !== null) {
                onChange(parsed);
            }
        }}
        onBlur={() => {
            setFocused(false);
            setText(formatted);
        }}
    />;
}

type RateInputProps = {
    id?: string;
    valueBps: number;
    onChange: (value: number) => void;
    ariaLabel: string;
    suffix?: string;
    className?: string;
};

export function RateInput({id, valueBps, onChange, ariaLabel, suffix = '%', className}: RateInputProps) {
    const formatted = formatRateInput(valueBps);
    const [text, setText] = useState(formatted);
    const [focused, setFocused] = useState(false);

    useEffect(() => {
        if (!focused) {
            setText(formatted);
        }
    }, [formatted, focused]);

    return <div className="relative">
        <Input
            id={id}
            aria-label={ariaLabel}
            inputMode="decimal"
            value={text}
            className={cn('pr-8', className)}
            onFocus={() => setFocused(true)}
            onChange={event => {
                setText(event.target.value);
                const parsed = parseRateInput(event.target.value);
                if (parsed !== null) {
                    onChange(parsed);
                }
            }}
            onBlur={() => {
                setFocused(false);
                setText(formatted);
            }}
        />
        <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-3 grid place-items-center text-xs font-semibold text-slate-400">{suffix}</span>
    </div>;
}
