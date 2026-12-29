import {Head} from '@inertiajs/react';
import type {Seo} from '@/types';

export function SeoHead({seo}: {seo: Seo}) {
    return <Head title={seo.title}>
        <meta name="description" content={seo.description}/>
        <meta name="robots" content={seo.robots}/>
        <link rel="canonical" href={seo.canonical}/>
        <meta property="og:type" content={seo.openGraph.type}/>
        <meta property="og:site_name" content={seo.openGraph.siteName}/>
        <meta property="og:title" content={seo.openGraph.title}/>
        <meta property="og:description" content={seo.openGraph.description}/>
        <meta property="og:url" content={seo.openGraph.url}/>
        {seo.image && <>
            <meta property="og:image" content={seo.image}/>
            <meta property="og:image:width" content="1200"/>
            <meta property="og:image:height" content="630"/>
            <meta property="og:image:alt" content={seo.openGraph.imageAlt ?? 'Benchly Labs - Free PDF and document tools for everyday work'}/>
            <meta name="twitter:image" content={seo.image}/>
        </>}
        {seo.publishedAt && <meta property="article:published_time" content={seo.publishedAt}/>}
        {seo.modifiedAt && <meta property="article:modified_time" content={seo.modifiedAt}/>}
        <meta name="twitter:card" content={seo.image ? 'summary_large_image' : 'summary'}/>
        <meta name="twitter:title" content={seo.openGraph.title}/>
        <meta name="twitter:description" content={seo.openGraph.description}/>
        {seo.jsonLd.map((data, index) => <script
            key={index}
            type="application/ld+json"
            dangerouslySetInnerHTML={{__html: JSON.stringify(data).replace(/</g, '\\u003c')}}
        />)}
    </Head>;
}
