import {Link} from '@inertiajs/react';
import {ChevronRight} from '@/components/icons';

export type BreadcrumbItem = {label: string; href?: string};

export function Breadcrumbs({items}: {items: BreadcrumbItem[]}) {
    return <nav aria-label="Breadcrumb"><ol className="flex flex-wrap items-center gap-1.5 text-sm text-slate-500">{items.map((item, index) => <li key={`${item.label}-${index}`} className="inline-flex items-center gap-1.5">{index > 0 && <ChevronRight aria-hidden="true" size={14}/>} {item.href ? <Link href={item.href} className="rounded-sm hover:text-brand-strong focus-visible:outline-2 focus-visible:outline-brand-secondary">{item.label}</Link> : <span aria-current="page" className="text-slate-700">{item.label}</span>}</li>)}</ol></nav>;
}
