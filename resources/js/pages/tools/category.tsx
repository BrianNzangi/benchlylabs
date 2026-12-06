import {AdSlot} from '@/components/ads/ad-slot';
import {SiteContainer} from '@/components/layout/site-container';
import {Breadcrumbs} from '@/components/navigation/breadcrumbs';
import {SeoHead} from '@/components/seo-head';
import {ToolCatalog, type ToolGroup} from '@/components/tools/tool-catalog';
import {AppLayout} from '@/layouts/app-layout';
import type {AdConfig, Seo} from '@/types';
import {Link} from '@inertiajs/react';
import {ArrowRight, BookOpen, LockKeyhole} from '@/components/icons';

type CategoryData = {
    id: string;
    name: string;
    description: string;
    route: string;
    toolCount: number;
    privacy: string;
    supportingTitle: string;
    supportingDescription: string;
};

export default function Category({category, groups, ads, seo}: {category: CategoryData; groups: ToolGroup[]; ads: AdConfig; seo: Seo}) {
    const hasTools = groups.some(group => group.tools.length > 0);

    return <AppLayout>
        <SeoHead seo={seo}/>
        <SiteContainer className="py-8 sm:py-10">
            <Breadcrumbs items={[{label: 'Home', href: '/'}, {label: category.name}]}/>
            <header className="mt-5 max-w-3xl">
                <p className="text-sm font-semibold text-[var(--primary)]">{category.toolCount} {category.toolCount === 1 ? 'tool' : 'tools'}</p>
                <h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">{category.name}</h1>
                <p className="mt-3 text-base leading-7 text-slate-600 sm:text-lg">{category.description}</p>
            </header>

            <div className="mt-6 flex flex-col gap-4 rounded-xl border border-brand-secondary/25 bg-brand-secondary/5 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-white text-brand-secondary ring-1 ring-brand-secondary/20"><BookOpen aria-hidden="true" size={20}/></span>
                    <div>
                        <p className="font-semibold text-brand-strong">Not sure which PDF tool you need?</p>
                        <p className="mt-1 text-sm leading-6 text-slate-600">Match your task to the right tool in the PDF tool guide.</p>
                    </div>
                </div>
                <Link href="/pages/choose-the-right-pdf-tool" className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-brand-secondary hover:text-brand-primary">
                    Read the guide
                    <ArrowRight aria-hidden="true" size={16}/>
                </Link>
            </div>

            <AdSlot placement="category-inline" config={ads}/>

            <div className="mt-8">
                {hasTools ? <ToolCatalog
                    groups={groups}
                    title="Browse PDF tools"
                    description="Filter by function, then open the tool that fits your file."
                /> : <section className="rounded-lg border bg-slate-50 p-6" aria-live="polite">
                    <h2 className="font-semibold">No tools are available yet</h2>
                    <p className="mt-1 text-sm leading-6 text-slate-600">PDF tools are temporarily unavailable. Please check back shortly.</p>
                </section>}

                <section aria-labelledby="category-help" className="mt-9 grid gap-5 border-y py-7 md:grid-cols-2">
                    <div>
                        <h2 id="category-help" className="text-xl font-bold tracking-tight">{category.supportingTitle}</h2>
                        <p className="mt-2 text-sm leading-6 text-slate-600">{category.supportingDescription}</p>
                    </div>
                    <div className="rounded-lg bg-emerald-50 p-5 text-emerald-950">
                        <h2 className="flex items-center gap-2 font-semibold"><LockKeyhole aria-hidden="true" size={18}/>Processing and privacy</h2>
                        <p className="mt-2 text-sm leading-6 text-emerald-900">{category.privacy}</p>
                    </div>
                </section>
            </div>
        </SiteContainer>
    </AppLayout>;
}
