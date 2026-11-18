import { Head, Link } from '@inertiajs/react';
export default function Category({ category, articles }: any) { return <><Head title={category.name} /><main className="mx-auto max-w-5xl px-6 py-12"><h1 className="text-4xl font-bold">{category.name}</h1>{articles.data.map((a:any)=><Link className="mt-6 block" href={`/blog/${a.slug}`} key={a.id}>{a.title}</Link>)}</main></>; }
