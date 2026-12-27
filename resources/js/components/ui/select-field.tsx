import type {ReactNode} from 'react';
import {Field} from '@/components/ui/field';
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from '@/components/ui/select';

type SelectOption = {value: string; label: ReactNode};

type SelectFieldProps = {
    id?: string;
    label?: string;
    ariaLabel?: string;
    name?: string;
    options: SelectOption[];
    value?: string;
    defaultValue?: string;
    onValueChange?: (value: string) => void;
    placeholder?: string;
    disabled?: boolean;
    error?: string;
    className?: string;
    triggerClassName?: string;
};

export function SelectField({id, label, ariaLabel, name, options, value, defaultValue, onValueChange, placeholder, disabled, error, className, triggerClassName}: SelectFieldProps) {
    return <Field label={label} htmlFor={id} error={error} className={className}>
        <Select name={name} value={value} defaultValue={defaultValue} onValueChange={onValueChange} disabled={disabled}>
            <SelectTrigger id={id} aria-label={ariaLabel ?? label} className={triggerClassName}><SelectValue placeholder={placeholder}/></SelectTrigger>
            <SelectContent>{options.map(option => <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>)}</SelectContent>
        </Select>
    </Field>;
}
