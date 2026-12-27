export function CheckboxField({id, label, hint, checked, onChange}: {id: string; label: string; hint?: string; checked: boolean; onChange: (checked: boolean) => void}) {
    return <div className="flex items-start gap-3 rounded-lg border border-[var(--admin-border)] bg-[var(--admin-panel-muted)] p-3">
        <input id={id} type="checkbox" checked={checked} onChange={event => onChange(event.target.checked)} className="mt-0.5 size-4 rounded accent-[var(--admin-accent)]"/>
        <div className="min-w-0">
            <label htmlFor={id} className="text-[13px] font-semibold text-[var(--admin-text)]">{label}</label>
            {hint && <p className="mt-0.5 text-[11px] leading-4 text-[var(--admin-text-muted)]">{hint}</p>}
        </div>
    </div>;
}
