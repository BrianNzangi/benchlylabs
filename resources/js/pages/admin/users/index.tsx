import {Form, Link} from '@inertiajs/react';
import {BadgeCheck, Search, ShieldCheck, UserRound, Users} from '@/components/icons';
import {AdminButton, AdminEmptyState, AdminPageHeader, AdminPagination, IdentityCell, SectionCard, SummaryCard, SummaryStrip} from '@/components/admin/admin-ui';
import {StatusBadge} from '@/components/admin/status-badge';
import {Input} from '@/components/ui/input';
import {SelectField} from '@/components/ui/select-field';
import {AdminLayout} from '@/layouts/admin-layout';
import type {AdminIdentity} from '@/types';

type UserSummary = {
    id: number;
    name: string;
    email: string;
    emailVerified: boolean;
    isAdmin: boolean;
    effectivePlan: 'free' | 'pro';
    createdAt: string | null;
};

type PaginationLink = {url: string | null; label: string; active: boolean};
type PaginatedUsers = {
    data: UserSummary[];
    current_page: number;
    last_page: number;
    from: number | null;
    to: number | null;
    total: number;
    links: PaginationLink[];
};

const displayDate = new Intl.DateTimeFormat('en', {dateStyle: 'medium'});

export default function UsersIndex({admin, users, filters, summary}: {
    admin: AdminIdentity;
    users: PaginatedUsers;
    filters: {search: string; verification: string; plan: string; sort: string};
    summary: {total: number; verified: number; pro: number; admins: number};
}) {
    const filtered = filters.search !== '' || filters.verification !== 'all' || filters.plan !== 'all' || filters.sort !== 'newest';
    const unverified = Math.max(0, summary.total - summary.verified);

    return <AdminLayout admin={admin} title="Users">
        <AdminPageHeader title="Users" description="Manage registered accounts, review verification status, and control administrative Pro access."/>

        <SectionCard
            className="mt-4"
            headingId="users-table-heading"
            title="Registered accounts"
            description={`${users.total} ${users.total === 1 ? 'user' : 'users'} matching the current view`}
            actions={users.total > 0 && <span className="text-[11px] text-[var(--admin-text-muted)]">Showing {users.from}–{users.to}</span>}
        >
            <div className="p-3 sm:p-4">
                <SummaryStrip>
                    <SummaryCard label="All users" value={summary.total.toLocaleString()} note="Registered accounts" icon={Users} tone="neutral"/>
                    <SummaryCard label="Verified" value={summary.verified.toLocaleString()} note={`${unverified.toLocaleString()} awaiting verification`} icon={BadgeCheck} tone="green"/>
                    <SummaryCard label="Pro access" value={summary.pro.toLocaleString()} note="Active administrative grants" icon={ShieldCheck} tone="violet"/>
                    <SummaryCard label="Administrators" value={summary.admins.toLocaleString()} note="Can access this workspace" icon={UserRound} tone="blue"/>
                </SummaryStrip>
            </div>

            <Form action="/admin/users" method="get" className="flex flex-wrap items-center gap-2 border-y border-[var(--admin-border)] bg-[var(--admin-panel-muted)] px-3 py-2.5 sm:px-4">
                <div className="relative min-w-0 flex-1 basis-56 sm:max-w-72">
                    <label htmlFor="users-search" className="sr-only">Search users</label>
                    <Search aria-hidden="true" size={15} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--admin-text-muted)]"/>
                    <Input id="users-search" name="search" type="search" maxLength={100} defaultValue={filters.search} placeholder="Name or email" className="h-9 min-h-0 py-1.5 pl-8 text-[13px]"/>
                </div>
                <SelectField ariaLabel="Verification" name="verification" defaultValue={filters.verification} triggerClassName="h-9 min-h-0 py-1.5 text-[13px]" className="w-[8.5rem] shrink-0" options={[
                    {value: 'all', label: 'All verification'},
                    {value: 'verified', label: 'Verified'},
                    {value: 'unverified', label: 'Unverified'},
                ]}/>
                <SelectField ariaLabel="Plan" name="plan" defaultValue={filters.plan} triggerClassName="h-9 min-h-0 py-1.5 text-[13px]" className="w-[7.5rem] shrink-0" options={[
                    {value: 'all', label: 'All plans'},
                    {value: 'free', label: 'Free'},
                    {value: 'pro', label: 'Pro'},
                ]}/>
                <SelectField ariaLabel="Registration order" name="sort" defaultValue={filters.sort} triggerClassName="h-9 min-h-0 py-1.5 text-[13px]" className="w-[9rem] shrink-0" options={[
                    {value: 'newest', label: 'Newest first'},
                    {value: 'oldest', label: 'Oldest first'},
                ]}/>
                <div className="ml-auto flex shrink-0 items-center gap-2">
                    <AdminButton type="submit">Apply</AdminButton>
                    {filtered && <AdminButton asChild variant="ghost"><Link href="/admin/users">Reset</Link></AdminButton>}
                </div>
            </Form>

            {users.data.length === 0
                ? <AdminEmptyState
                    icon={UserRound}
                    title={filtered ? 'No users match your filters.' : 'No registered users yet.'}
                    description={filtered ? 'Adjust the search or clear the active filters.' : undefined}
                    action={filtered ? <Link href="/admin/users" className="text-xs font-medium text-[var(--admin-accent)] hover:underline">Reset filters</Link> : undefined}
                />
                : <div className="admin-table-scroll">
                    <table className="admin-table min-w-[56rem] text-left">
                        <thead>
                            <tr>
                                <th>User</th>
                                <th>Role</th>
                                <th>Verification</th>
                                <th>Plan</th>
                                <th>Registered</th>
                                <th className="text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody>{users.data.map(user => <tr key={user.id}>
                            <th scope="row" className="max-w-72">
                                <IdentityCell name={user.name} meta={user.email} href={`/admin/users/${user.id}`} tone={user.isAdmin ? 'violet' : 'neutral'}/>
                            </th>
                            <td>{user.isAdmin ? <StatusBadge tone="violet">Admin</StatusBadge> : <StatusBadge tone="slate">Member</StatusBadge>}</td>
                            <td>{user.emailVerified ? <StatusBadge tone="green" dot>Verified</StatusBadge> : <StatusBadge tone="amber" dot>Unverified</StatusBadge>}</td>
                            <td>{user.effectivePlan === 'pro' ? <StatusBadge tone="blue" dot>Pro</StatusBadge> : <StatusBadge tone="slate">Free</StatusBadge>}</td>
                            <td className="whitespace-nowrap text-xs text-[var(--admin-text-muted)]">{user.createdAt ? displayDate.format(new Date(user.createdAt)) : 'Unavailable'}</td>
                            <td className="text-right">
                                <Link href={`/admin/users/${user.id}`} aria-label={`View user ${user.name}`} className="inline-flex h-8 items-center rounded-lg px-2 text-xs font-medium text-[var(--admin-accent)] transition hover:bg-[var(--admin-accent-soft)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--admin-focus)]">View</Link>
                            </td>
                        </tr>)}</tbody>
                    </table>
                </div>}

            <AdminPagination label="User pagination" links={users.links} summary={users.total === 0 ? 'No users' : `Showing ${users.from ?? 0}–${users.to ?? 0} of ${users.total}`}/>
        </SectionCard>
    </AdminLayout>;
}
