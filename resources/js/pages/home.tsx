import {Link} from '@inertiajs/react';
import {ArrowRight} from 'lucide-react';
import {AdRailLayout} from '@/components/ads/ad-rail-layout';
import {AdSlot} from '@/components/ads/ad-slot';
import {FeaturedTools} from '@/components/home/featured-tools';
import {HowItWorks} from '@/components/home/how-it-works';
import {SiteFeatures} from '@/components/home/site-features';
import {SiteContainer} from '@/components/layout/site-container';
import {SeoHead} from '@/components/seo-head';
import {UniversalFileWorkspace} from '@/components/tools/universal-file-workspace';
import type {ToolGroup} from '@/components/tools/tool-catalog';
import {AppLayout} from '@/layouts/app-layout';
import type {FileActionManifest} from '@/lib/file-router';
import type {AdConfig, Seo} from '@/types';

type Props = {fileActionManifest: FileActionManifest; toolGroups: ToolGroup[]; ads: AdConfig; seo: Seo};

export default function Home({fileActionManifest, toolGroups, ads, seo}: Props) {
    return <AppLayout>
        <SeoHead seo={seo}/>
        <section className="bg-(--background)">
            <SiteContainer className="py-8 text-center sm:py-10">
                <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">All your PDF tools in one place</h1>
                <p className="mx-auto mt-2 max-w-xl text-base text-slate-600">Drop a PDF, JPG, or Word file to see what's possible, or browse the full toolkit.</p>
                <AdSlot placement="tool-top" config={ads}/>
                <div className="mt-5 text-left">
                    <AdRailLayout ads={ads}>
                        <div>
                            <UniversalFileWorkspace manifest={fileActionManifest}/>
                            <p className="mt-4 text-center"><Link href="/pdf" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-ink hover:text-brand-ink">Browse all PDF tools <ArrowRight aria-hidden="true" size={16}/></Link></p>
                            <HowItWorks/>
                        </div>
                    </AdRailLayout>
                </div>
            </SiteContainer>
        </section>
        <FeaturedTools groups={toolGroups} ads={ads}/>
        <SiteFeatures/>
    </AppLayout>;
}
