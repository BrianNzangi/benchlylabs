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
        <SiteContainer className="py-12 sm:py-14">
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
            <div className="flex flex-col gap-5 pt-6 text-sm text-(--footer-muted) sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-4">
                    <Link href="/" className="inline-flex items-center"><img src="/brand/benchly-labs-logo-light.png" alt="Benchly Labs" className="h-8 w-auto"/></Link>
                    <a href="https://twelve.tools" target="_blank" rel="noopener noreferrer" className="inline-flex shrink-0 items-center"><img src="https://twelve.tools/badge0-white.svg" alt="Featured on Twelve Tools" width="148" height="40"/></a>
                </div>
                <p className="sm:ml-auto sm:text-right">© {new Date().getFullYear()} Benchly Labs. Simple tools, thoughtfully built. <span className="whitespace-nowrap">Made with <span role="img" aria-label="love">❤️</span></span></p>
            </div>
        </SiteContainer>
    </footer>;
}
