import {Download, MousePointerClick, UploadCloud} from '@/components/icons';

const steps = [
    {icon: UploadCloud, title: 'Drop a file', description: 'Add a PDF, JPG, or Word document. Benchly checks it in your browser and shows the actions that fit.'},
    {icon: MousePointerClick, title: 'Choose an action', description: 'Organize, convert, optimize, edit, secure, run OCR, or create business documents, then continue in one click.'},
    {icon: Download, title: 'Download the result', description: 'Server-side tools process in private temporary storage, and results expire automatically.'},
] as const;

export function HowItWorks() {
    return <section aria-labelledby="how-it-works" className="mt-6 text-left rounded-xl bg-white p-2 sm:mt-8 lg:mt-12 lg:p-4">
        <h2 id="how-it-works" className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">From file to finished in three steps</h2>

        <ol className="mt-4 grid gap-4 md:grid-cols-3">
            {steps.map(({icon: Icon, title, description}, index) => <li key={title} className="rounded-xl border bg-(--surface-muted) p-4">
                <div className="flex items-center justify-between gap-3">
                    <span className="grid size-11 place-items-center rounded-xl bg-brand-secondary/20 text-brand-secondary"><Icon aria-hidden="true" size={22}/></span>
                    <span className="rounded-full bg-brand-accent px-2.5 py-1 text-xs font-bold uppercase tracking-wide text-brand-primary">Step {index + 1}</span>
                </div>
                <h3 className="mt-4 text-lg font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
            </li>)}
        </ol>
    </section>;
}
