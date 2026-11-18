import type {PropsWithChildren, ReactNode} from 'react';
import {AdRailLayout} from '@/components/ads/ad-rail-layout';
import {AdSlot} from '@/components/ads/ad-slot';
import {SiteContainer} from '@/components/layout/site-container';
import {Breadcrumbs, type BreadcrumbItem} from '@/components/navigation/breadcrumbs';
import type {AdConfig} from '@/types';

/**
 * @deprecated Legacy tool shell retired by UI-TOOL-ROLLOUT-016. Every tool page
 * now renders `ToolWorkbench` directly. Kept for reference and safe deletion.
 */
type Props = PropsWithChildren<{title: string; description: string; breadcrumbs: BreadcrumbItem[]; ads: AdConfig; icon?: ReactNode; privacy?: ReactNode; related?: ReactNode; supporting?: ReactNode}>;

export function ToolPageShell({title, description, breadcrumbs, ads, icon, privacy, related, supporting, children}: Props) {
    return <main className="py-6 sm:py-8"><SiteContainer><Breadcrumbs items={breadcrumbs}/><header className="mx-auto mt-6 max-w-3xl text-center">{icon}<h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1><p className="mt-3 text-base leading-7 text-slate-600 sm:text-lg">{description}</p></header><AdSlot placement="tool-top" config={ads}/><AdRailLayout ads={ads}>{children}</AdRailLayout>{privacy && <div className="mt-5">{privacy}</div>}{related && <section className="mt-10">{related}</section>}{supporting && <section className="mt-10">{supporting}</section>}</SiteContainer></main>;
}
