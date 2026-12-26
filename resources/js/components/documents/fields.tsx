import type {PropsWithChildren, ReactNode} from 'react';
import {Field} from '@/components/ui/field';
import {Input} from '@/components/ui/input';
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from '@/components/ui/select';
import {Textarea} from '@/components/ui/textarea';
import type {Party} from '@/lib/documents/types';

export function SectionCard({title, description, actions, children}: PropsWithChildren<{title: string; description?: string; actions?: ReactNode}>) {
    return <section className="rounded-xl border bg-white p-4 shadow-xs sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
                <h2 className="text-base font-semibold text-brand-strong">{title}</h2>
                {description && <p className="mt-1 text-sm text-slate-500">{description}</p>}
            </div>
            {actions}
        </div>
        <div className="mt-4 grid gap-3">{children}</div>
    </section>;
}

export function TextField({label, value, onChange, type = 'text', placeholder, hint, error, id}: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    type?: string;
    placeholder?: string;
    hint?: string;
    error?: string;
    id?: string;
}) {
    return <Field label={label} htmlFor={id} hint={hint} error={error}>
        <Input id={id} type={type} value={value} placeholder={placeholder} onChange={event => onChange(event.target.value)}/>
    </Field>;
}

export function AddressField({value, onChange, id = 'address'}: {value: string[]; onChange: (lines: string[]) => void; id?: string}) {    return <Field label="Address" htmlFor={id} hint="One line per row. Leave blank to omit.">
        <Textarea
            id={id}
            value={value.join('\n')}
            rows={3}
            onChange={event => onChange(event.target.value.split('\n').map(line => line.trim()).filter((line, index, lines) => line !== '' || index < lines.length - 1))}
        />
    </Field>;
}

export function PartyFields({party, onChange, showCompany = true, requiredName = true, nameLabel = 'Name', prefix}: {    party: Party;
    onChange: (patch: Partial<Party>) => void;
    showCompany?: boolean;
    requiredName?: boolean;
    nameLabel?: string;
    prefix: string;
}) {
    return <>
        <div className="grid gap-3 sm:grid-cols-2">
            <TextField
                id={`${prefix}-name`}
                label={requiredName ? `${nameLabel} *` : nameLabel}
                value={party.name ?? ''}
                onChange={value => onChange({name: value})}
                placeholder={prefix === 'business' ? 'Your business name' : 'Customer name'}
            />
            {showCompany && <TextField
                id={`${prefix}-company`}
                label="Company"
                value={party.company ?? ''}
                onChange={value => onChange({company: value})}
            />}
            <TextField
                id={`${prefix}-email`}
                label="Email"
                type="email"
                value={party.email ?? ''}
                onChange={value => onChange({email: value})}
            />
            <TextField
                id={`${prefix}-phone`}
                label="Phone"
                value={party.phone ?? ''}
                onChange={value => onChange({phone: value})}
            />
            {prefix === 'business' && <TextField
                id={`${prefix}-website`}
                label="Website"
                value={party.website ?? ''}
                onChange={value => onChange({website: value})}
            />}
            <TextField
                id={`${prefix}-tax`}
                label="Tax / VAT number"
                value={party.taxId ?? ''}
                onChange={value => onChange({taxId: value})}
            />
        </div>
        <AddressField id={`${prefix}-address`} value={party.addressLines} onChange={lines => onChange({addressLines: lines})}/>
    </>;
}

export function SimpleSelect<T extends string>({id, value, onChange, options, ariaLabel}: {
    id?: string;
    value: T;
    onChange: (value: T) => void;
    options: {value: T; label: string}[];
    ariaLabel: string;
}) {
    return <Select value={value} onValueChange={next => onChange(next as T)}>
        <SelectTrigger id={id} aria-label={ariaLabel}><SelectValue/></SelectTrigger>
        <SelectContent>
            {options.map(option => <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>)}
        </SelectContent>
    </Select>;
}
