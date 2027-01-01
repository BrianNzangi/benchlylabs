import {Cloud, Cpu, Eye, Gift, LayoutGrid, MonitorSmartphone, MousePointerClick, Ruler, ShieldCheck} from '@/components/icons';
import {SiteContainer} from '@/components/layout/site-container';

const features = [
    {icon: LayoutGrid, title: 'A focused PDF & document toolkit', description: 'Organize, convert, optimize, edit, and secure PDFs, run OCR on scans, or create invoices, receipts, and quotations — all in one place.'},
    {icon: MousePointerClick, title: 'Three steps, no friction', description: 'Drop a file, pick an action, download the result. The homepage only shows tools that can handle your file.'},
    {icon: ShieldCheck, title: 'Private by design', description: 'File detection happens in your browser. Files are only sent when you continue, processed in private temporary storage, and removed automatically.'},
    {icon: Cloud, title: 'Nothing to install', description: 'Every tool runs in a modern web browser. No desktop software, extensions, or accounts required.'},
    {icon: MonitorSmartphone, title: 'Works on any device', description: 'Use a desktop, tablet, or phone. The interface adapts to the screen and browser you already have.'},
    {icon: Cpu, title: 'Kind to your device', description: 'Processing happens on our servers, so large jobs do not tie up your computer’s memory or battery.'},
    {icon: Gift, title: 'Free to use', description: 'All Benchly Labs PDF and document tools are free. Advertising keeps the service free; no subscription or sign-up is required to start.'},
    {icon: Ruler, title: 'Limits you can see', description: 'File size and page limits are shown before processing begins, so there are no surprises halfway through.'},
    {icon: Eye, title: 'Clear about your files', description: 'Each tool explains how it handles your document before you start. You stay in control of what leaves your device.'},
] as const;

export function SiteFeatures() {
    return <section aria-labelledby="site-features" className="bg-(--background)">
        <SiteContainer className="py-6 lg:py-8">
            <div className="mx-auto max-w-2xl text-center">
                <h2 id="site-features" className="mt-2 text-2xl font-bold tracking-tight text-brand-heading sm:text-3xl">Simple PDF &amp; document tools, thoughtfully built.</h2>
                <span aria-hidden="true" className="mx-auto my-4 block h-1 w-12 rounded-full bg-brand-accent"/>
            </div>
            <ul className="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
                {features.map(({icon: Icon, title, description}) => <li key={title} className="text-left">
                    <span className="grid size-11 place-items-center rounded-xl bg-brand-secondary/10 text-brand-secondary ring-1 ring-brand-secondary/20"><Icon aria-hidden="true" size={22}/></span>
                    <h3 className="mt-2 text-lg font-semibold text-brand-heading">{title}</h3>
                    <p className="mt-2 max-w-sm text-md leading-6 text-slate-600">{description}</p>
                </li>)}
            </ul>
        </SiteContainer>
    </section>;
}
