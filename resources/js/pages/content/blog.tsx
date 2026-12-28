import {Link} from '@inertiajs/react';
import {ArrowRight} from '@/components/icons';
import {ArticleCard, type ArticleCardData} from '@/components/content/article-card';
import {SiteContainer} from '@/components/layout/site-container';
import {SeoHead} from '@/components/seo-head';
import {AppLayout} from '@/layouts/app-layout';
import type {Seo} from '@/types';

type BlogCategory = {
    name: string;
    slug: string;
    description: string | null;
    public_articles_count: number;
    articles: ArticleCardData[];
};

export default function Blog({featured, categories, seo}: {featured: ArticleCardData[]; categories: BlogCategory[]; seo: Seo}) {
    const hasContent = featured.length > 0 || categories.length > 0;

    return <AppLayout>
        <SeoHead seo={seo}/>
        <SiteContainer className="py-12">
            <div className="flex flex-col-reverse items-start gap-8 sm:flex-row sm:items-center sm:justify-between">
                <div className="max-w-2xl">
                    <h1 className="text-4xl font-bold tracking-tight">PDF guides and tutorials</h1>
                    <p className="mt-3 text-lg text-slate-600">Practical explanations for common PDF tasks, from merging and compressing to converting and securing documents.</p>
                </div>
                <img src="/images/blog-image.png" alt="" aria-hidden="true" className="w-40 shrink-0 self-center sm:w-40 lg:w-52"/>
            </div>

            {!hasContent && <p className="mt-10 rounded-xl border bg-white p-5 text-slate-600">New guides are being prepared. In the meantime, browse the <Link href="/workspace" className="font-semibold text-brand-secondary">Benchly Labs tools</Link>.</p>}

            {featured.length > 0 && <section aria-labelledby="featured-guides-heading" className="mt-10">
                <div className="pb-2">
                    <h2 id="featured-guides-heading" className="text-2xl font-bold tracking-tight text-brand-heading">Featured guides</h2>
                </div>
                <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {featured.map(article => <ArticleCard key={article.id} article={article}/>)}
                </div>
            </section>}

            {categories.map(category => <section key={category.slug} aria-labelledby={`category-${category.slug}-heading`} className="mt-12">
                <div className="flex flex-wrap items-end justify-between gap-3 pb-2">
                    <div>
                        <h2 id={`category-${category.slug}-heading`} className="text-2xl font-bold tracking-tight text-brand-heading">{category.name}</h2>
                        {category.description && <p className="mt-1 max-w-2xl text-sm text-slate-600">{category.description}</p>}
                    </div>
                    <Link href={`/blog/categories/${category.slug}`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-secondary hover:text-brand-primary">
                        All articles ({category.public_articles_count})
                        <ArrowRight aria-hidden="true" size={16}/>
                    </Link>
                </div>
                <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {category.articles.map(article => <ArticleCard key={article.id} article={article} subtitle={category.name}/>)}
                </div>
            </section>)}
        </SiteContainer>
    </AppLayout>;
}
