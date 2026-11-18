export function CheckboxField({id, label, hint, checked, onChange}: {id: string; label: string; hint?: string; checked: boolean; onChange: (checked: boolean) => void}) {
    return <div className="flex items-start gap-3 rounded-lg border bg-slate-50 p-3">
        <input id={id} type="checkbox" checked={checked} onChange={event => onChange(event.target.checked)} className="mt-0.5 size-4 rounded border-slate-300 accent-brand-secondary"/>
        <div className="min-w-0">
            <label htmlFor={id} className="text-sm font-semibold text-slate-800">{label}</label>
            {hint && <p className="mt-0.5 text-xs leading-5 text-slate-500">{hint}</p>}
        </div>
    </div>;
}
