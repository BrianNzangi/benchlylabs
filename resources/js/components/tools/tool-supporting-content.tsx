import {ChevronDown} from 'lucide-react';
import type {PropsWithChildren, ReactNode} from 'react';

export function ToolSupportingShell({children}: PropsWithChildren) {
    return <div className="mx-auto max-w-3xl space-y-5">{children}</div>;
}

export function ToolHowTo({steps, title, children}: {steps: ReactNode[]; title: string; children?: ReactNode}) {
    return <section className="rounded-lg bg-white p-5">
        <h2 className="text-lg font-semibold">{title}</h2>
        <ol className="mt-2 list-decimal space-y-2 pl-5 text-md leading-6 text-slate-600">
            {steps.map((step, index) => <li key={index}>{step}</li>)}
        </ol>
        {children}
    </section>;
}

export function ToolWhatItDoes({items, title}: {items: ReactNode[]; title: string}) {
    return <section className="rounded-lg bg-white p-5">
        <h2 className="text-lg font-semibold">{title}</h2>
        <ul className="mt-2 space-y-2 text-md leading-6 text-slate-600">
            {items.map((item, index) => <li key={index}>{item}</li>)}
        </ul>
    </section>;
}

export function ToolLimits({items, title = 'Before you start'}: {items: {label: string; value: ReactNode}[]; title?: string}) {
    return <section className="rounded-lg bg-white p-5">
        <h2 className="text-lg font-semibold">{title}</h2>
        <dl className="mt-2 grid grid-cols-2 gap-3 text-md">
            {items.map(item => <div key={item.label}><dt className="text-slate-500">{item.label}</dt><dd className="font-semibold">{item.value}</dd></div>)}
        </dl>
    </section>;
}

export function ToolUses({uses, title = 'Common uses'}: {uses: string[]; title?: string}) {
    return <section className="rounded-lg bg-slate-50 p-5">
        <h2 className="font-semibold">{title}</h2>
        <div className="mt-3 flex flex-wrap gap-2">
            {uses.map(use => <span key={use} className="rounded-full border bg-white px-3 py-1.5 text-sm font-medium text-slate-600">{use}</span>)}
        </div>
    </section>;
}

export function ToolFaq({faqs, defaultOpen = false}: {faqs: {question: string; answer: ReactNode}[]; defaultOpen?: boolean}) {
    return <section>
        <h2 className="text-xl font-bold">Frequently asked questions</h2>
        <div className="mt-4 space-y-2">
            {faqs.map((faq, index) => <details key={faq.question} open={defaultOpen && index === 0 ? true : undefined} className="group rounded-lg border bg-white p-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-lg font-semibold text-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary">
                    {faq.question}
                    <ChevronDown aria-hidden="true" size={17} className="shrink-0 text-slate-400 transition-transform group-open:rotate-180"/>
                </summary>
                <p className="mt-2 text-md leading-6 text-slate-600">{faq.answer}</p>
            </details>)}
        </div>
    </section>;
}
