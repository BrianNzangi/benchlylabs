import {Link, usePage} from '@inertiajs/react';
import {Bot, ChartNoAxesCombined, FileText, FolderTree, Globe, LayoutDashboard, Mail, Megaphone, Settings2, Star, Users, Wrench, type IconComponent} from '@/components/icons';

export type AdminNavigationItem = {
    label: string;
    href: string;
    icon: IconComponent;
};

export type AdminNavigationGroup = {
    label: string;
    items: AdminNavigationItem[];
};

export const adminNavigationGroups: AdminNavigationGroup[] = [
    {
        label: 'Workspace',
        items: [
            {label: 'Overview', href: '/admin', icon: LayoutDashboard},
            {label: 'Users', href: '/admin/users', icon: Users},
            {label: 'Tools', href: '/admin/tools', icon: Wrench},
        ],
    },
    {
        label: 'Content',
        items: [
            {label: 'Articles', href: '/admin/content/articles', icon: FileText},
            {label: 'Pages', href: '/admin/content/pages', icon: FileText},
            {label: 'Categories', href: '/admin/content/categories', icon: FolderTree},
        ],
    },
    {
        label: 'Inbox',
        items: [
            {label: 'Messages', href: '/admin/messages', icon: Mail},
            {label: 'Feedback', href: '/admin/feedback', icon: Star},
        ],
    },
    {
        label: 'Growth',
        items: [
            {label: 'Analytics', href: '/admin/analytics', icon: ChartNoAxesCombined},
            {label: 'AI visibility', href: '/admin/ai-visibility', icon: Bot},
            {label: 'Ads', href: '/admin/ads', icon: Megaphone},
        ],
    },
    {
        label: 'Settings',
        items: [
            {label: 'Ad settings', href: '/admin/ads/settings', icon: Settings2},
            {label: 'Open graph', href: '/admin/opengraph', icon: Globe},
        ],
    },
];

export const adminNavigation: AdminNavigationItem[] = adminNavigationGroups.flatMap(group => group.items);

export function AdminNavigation({onNavigate}: {onNavigate?: () => void}) {
    const {url, props} = usePage<{unreadMessages?: number}>();
    const currentPath = url.split(/[?#]/, 1)[0];
    const unreadMessages = props.unreadMessages ?? 0;
    const activeHref = adminNavigation
        .filter(item => currentPath === item.href || currentPath.startsWith(`${item.href}/`))
        .sort((left, right) => right.href.length - left.href.length)[0]?.href;

    return <nav aria-label="Administration" className="space-y-5">
        {adminNavigationGroups.map(group => <div key={group.label}>
            <p className="px-2.5 pb-1.5 text-[11px] font-medium tracking-[0.01em] text-[var(--admin-text-muted)]">{group.label}</p>
            <ul className="space-y-0.5">
                {group.items.map(item => {
                    const Icon = item.icon;
                    const isActive = item.href === activeHref;

                    return <li key={item.href}>
                        <Link
                            href={item.href}
                            onClick={onNavigate}
                            aria-current={isActive ? 'page' : undefined}
                            className={`flex min-h-8 items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-[13px] transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--admin-focus)] ${isActive ? 'bg-[var(--admin-nav-active)] font-semibold text-[var(--admin-text)]' : 'font-medium text-[var(--admin-text-secondary)] hover:bg-[var(--admin-panel-hover)] hover:text-[var(--admin-text)]'}`}
                        >
                            <Icon aria-hidden="true" size={17} className={isActive ? 'text-[var(--admin-accent)]' : 'text-[var(--admin-text-muted)]'}/>
                            <span className="min-w-0 flex-1 truncate">{item.label}</span>
                            {item.href === '/admin/messages' && unreadMessages > 0 && <span data-tone="red" className="admin-badge min-h-0 px-1.5 py-0 text-[10px]" aria-label={`${unreadMessages} unread messages`}>{unreadMessages > 99 ? '99+' : unreadMessages}</span>}
                        </Link>
                    </li>;
                })}
            </ul>
        </div>)}
    </nav>;
}
