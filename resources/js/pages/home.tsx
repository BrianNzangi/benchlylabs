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
            <SiteContainer className="py-6 text-center sm:py-8">
                <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Free PDF &amp; Document Tools for Everyday Work</h1>
                <p className="mx-auto mt-2 max-w-2xl text-base text-slate-600">Convert, edit, compress, merge and split PDFs, or create invoices, receipts and quotations in your browser. Every tool is free to try, with nothing to install and no account required.</p>
                <div className="mt-8 text-left">
                    <AdRailLayout ads={ads}>
                        <div>
                            <UniversalFileWorkspace manifest={fileActionManifest}/>
                            <AdSlot placement="tool-top" config={ads}/>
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
