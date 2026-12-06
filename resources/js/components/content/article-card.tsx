import {Link} from '@inertiajs/react';
import {FileText} from '@/components/icons';

export type ArticleCardData = {
    id: number;
    title: string;
    slug: string;
    excerpt: string | null;
    featured_image_url: string | null;
    category?: {name: string; slug: string} | null;
};

export function ArticleCard({article, subtitle}: {article: ArticleCardData; subtitle?: string}) {
    return <article className="group flex flex-col border bg-white p-2 transition duration-200 hover:border-slate-300 rounded-xl">
        <Link href={`/blog/${article.slug}`} aria-hidden="true" tabIndex={-1} className="block overflow-hidden rounded-xl bg-slate-100">
            {article.featured_image_url
                ? <img src={article.featured_image_url} alt="" loading="lazy" className="aspect-video w-full object-cover transition duration-300 rounded-xl"/>
                : <div className="grid aspect-video place-items-center bg-linear-to-br from-brand-primary to-brand-secondary text-white"><FileText aria-hidden="true" size={38}/></div>}
        </Link>
        <div className="flex flex-1 flex-col px-0 pb-1 pt-4">
            <p className="text-xs font-bold uppercase text-brand-accent">{subtitle ?? article.category?.name ?? article.excerpt ?? 'PDF guide'}</p>
            <h2 className="text-lg font-semibold tracking-tight text-brand-heading">
                <Link href={`/blog/${article.slug}`} className="hover:text-brand-secondary">{article.title}</Link>
            </h2>
        </div>
    </article>;
}
