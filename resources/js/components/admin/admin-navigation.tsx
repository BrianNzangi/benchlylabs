import {Link, usePage} from '@inertiajs/react';
import {Bot, ChartNoAxesCombined, FileText, FolderTree, LayoutDashboard, Mail, Megaphone, Settings2, Star, Users, type IconComponent} from '@/components/icons';

export type AdminNavigationItem = {
    label: string;
    href: string;
    icon: IconComponent;
};

export const adminNavigation: AdminNavigationItem[] = [
    {label: 'Overview', href: '/admin', icon: LayoutDashboard},
    {label: 'Users', href: '/admin/users', icon: Users},
    {label: 'Articles', href: '/admin/content/articles', icon: FileText},
    {label: 'Pages', href: '/admin/content/pages', icon: FileText},
    {label: 'Categories', href: '/admin/content/categories', icon: FolderTree},
    {label: 'Messages', href: '/admin/messages', icon: Mail},
    {label: 'Feedback', href: '/admin/feedback', icon: Star},
    {label: 'Analytics', href: '/admin/analytics', icon: ChartNoAxesCombined},
    {label: 'AI visibility', href: '/admin/ai-visibility', icon: Bot},
    {label: 'Ads', href: '/admin/ads', icon: Megaphone},
    {label: 'Ad settings', href: '/admin/ads/settings', icon: Settings2},
];

export function AdminNavigation({onNavigate}: {onNavigate?: () => void}) {
    const {url, props} = usePage<{unreadMessages?: number}>();
    const currentPath = url.split(/[?#]/, 1)[0];
    const unreadMessages = props.unreadMessages ?? 0;
    const activeHref = adminNavigation
        .filter(item => currentPath === item.href || currentPath.startsWith(`${item.href}/`))
        .sort((left, right) => right.href.length - left.href.length)[0]?.href;

    return <nav aria-label="Administration">
        <p className="px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">Workspace</p>
        <ul className="mt-2 space-y-1">
            {adminNavigation.map(item => {
                const Icon = item.icon;
                const isActive = item.href === activeHref;

                return <li key={item.href}>
                    <Link href={item.href} onClick={onNavigate} aria-current={isActive ? 'page' : undefined} className={`flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary ${isActive ? 'bg-brand-soft text-brand-ink' : 'text-slate-600 hover:bg-slate-100 hover:text-brand-strong'}`}>
                        <Icon aria-hidden="true" size={19}/>
                        <span className="min-w-0 flex-1 truncate">{item.label}</span>
                        {item.href === '/admin/messages' && unreadMessages > 0 && <span className="inline-flex min-w-5 shrink-0 items-center justify-center rounded-full bg-brand-secondary px-1.5 py-0.5 text-[10px] font-bold text-white" aria-label={`${unreadMessages} unread messages`}>{unreadMessages > 99 ? '99+' : unreadMessages}</span>}
                    </Link>
                </li>;
            })}
        </ul>
    </nav>;
}
