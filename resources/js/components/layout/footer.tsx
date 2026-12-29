import {Link, usePage} from '@inertiajs/react';
import {useAdConsent} from '@/components/ads/ad-consent';
import {SiteContainer} from '@/components/layout/site-container';
import type {NavCategory} from '@/types';

type SharedProps = {nav: NavCategory[]};

const directory = [
    {label: 'About', href: '/about'},
    {label: 'Blog', href: '/blog'},
    {label: 'PDF tool guide', href: '/pages/choose-the-right-pdf-tool'},
    {label: 'Contact', href: '/contact'},
    {label: 'Terms of use', href: '/pages/terms-of-use'},
    {label: 'Privacy policy', href: '/pages/privacy-policy'},
] as const;

export function Footer() {
    const {props} = usePage<SharedProps>();
    const {required: consentRequired, openSettings} = useAdConsent();
    const groups = (props.nav ?? []).flatMap(category => category.groups).filter(group => group.name !== null);

    return <footer className="border-t bg-brand-primary text-(--footer-foreground)">
        <SiteContainer className="pt-12 sm:pt-14">
            <div className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
                {groups.map(group => <nav key={group.id} aria-label={group.name ?? undefined}>
                    <h2 className="text-base font-bold text-white">{group.name}</h2>
                    <ul className="mt-4 grid gap-3 text-sm">
                        {group.tools.map(tool => <li key={tool.id}><Link href={tool.route} className="inline-flex min-h-6 items-center transition hover:text-brand-secondary-light focus-visible:text-brand-secondary-light">{tool.name}</Link></li>)}
                    </ul>
                </nav>)}
            </div>
            <nav aria-label="Footer directory" className="mt-12 flex flex-wrap gap-x-6 gap-y-3 border-b border-white/15 pb-6 text-sm font-semibold text-white">
                {directory.map(link => <Link key={link.href} href={link.href} className="transition hover:text-brand-secondary-light focus-visible:text-brand-secondary-light">{link.label}</Link>)}
                {consentRequired && <button type="button" onClick={openSettings} className="text-left transition hover:text-brand-secondary-light focus-visible:text-brand-secondary-light">Cookie settings</button>}
            </nav>
        </SiteContainer>
    </footer>;
}
