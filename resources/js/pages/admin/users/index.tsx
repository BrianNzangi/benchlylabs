import {Form, Link} from '@inertiajs/react';
import {Search, UserRound} from 'lucide-react';
import type {ReactNode} from 'react';
import {AdminPageHeader} from '@/components/admin/admin-page-header';
import {Button} from '@/components/ui/button';
import {Field} from '@/components/ui/field';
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

const paginationLabel = (label: string) => label.replace('&laquo;', '‹').replace('&raquo;', '›');

function StatusBadge({children, tone}: {children: ReactNode; tone: 'green' | 'blue' | 'slate' | 'amber'}) {
    const tones = {
        green: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
        blue: 'bg-brand-soft text-brand-ink ring-brand-secondary/30',
        slate: 'bg-slate-100 text-slate-700 ring-slate-200',
        amber: 'bg-amber-50 text-amber-700 ring-amber-200',
    };

    return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${tones[tone]}`}>{children}</span>;
}

export default function UsersIndex({admin, users, filters}: {
    admin: AdminIdentity;
    users: PaginatedUsers;
    filters: {search: string; verification: string; plan: string; sort: string};
}) {
    const filtered = filters.search !== '' || filters.verification !== 'all' || filters.plan !== 'all' || filters.sort !== 'newest';

    return <AdminLayout admin={admin} title="Users">
        <AdminPageHeader title="Users">Manage registered accounts, review verification status, and control administrative Pro access.</AdminPageHeader>

        <Form action="/admin/users" method="get" className="mt-6 grid gap-4 rounded-xl border bg-white p-4 md:grid-cols-2 xl:grid-cols-[minmax(16rem,1fr)_12rem_10rem_10rem_auto] xl:items-end">
            <Field label="Search users" htmlFor="users-search">
                <span className="relative">
                    <Search aria-hidden="true" size={17} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/>
                    <Input id="users-search" name="search" type="search" maxLength={100} defaultValue={filters.search} placeholder="Name or email" className="pl-10"/>
                </span>
            </Field>
            <SelectField label="Verification" name="verification" defaultValue={filters.verification} options={[
                {value: 'all', label: 'All'},
                {value: 'verified', label: 'Verified'},
                {value: 'unverified', label: 'Unverified'},
            ]}/>
            <SelectField label="Plan" name="plan" defaultValue={filters.plan} options={[
                {value: 'all', label: 'All'},
                {value: 'free', label: 'Free'},
                {value: 'pro', label: 'Pro'},
            ]}/>
            <SelectField label="Registration" name="sort" defaultValue={filters.sort} options={[
                {value: 'newest', label: 'Newest first'},
                {value: 'oldest', label: 'Oldest first'},
            ]}/>
            <div className="flex flex-wrap gap-2">
                <Button type="submit">Apply filters</Button>
                {filtered && <Button asChild variant="outline"><Link href="/admin/users">Reset</Link></Button>}
            </div>
        </Form>

        <section aria-labelledby="users-table-heading" className="mt-6 overflow-hidden rounded-xl border bg-white">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4">
                <div><h2 id="users-table-heading" className="font-semibold text-slate-950">Registered accounts</h2><p className="mt-1 text-sm text-slate-500">{users.total} {users.total === 1 ? 'user' : 'users'}</p></div>
                {users.total > 0 && <p className="text-sm text-slate-500">Showing {users.from}–{users.to}</p>}
            </div>
            {users.data.length === 0 ? <div className="grid justify-items-center gap-3 px-5 py-14 text-center">
                <UserRound aria-hidden="true" size={36} className="text-slate-300"/>
                <p className="font-semibold text-slate-800">{filtered ? 'No users match your filters.' : 'No registered users yet.'}</p>
                {filtered && <Link href="/admin/users" className="text-sm font-semibold text-brand-ink underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary">Reset filters</Link>}
            </div> : <div className="overflow-x-auto">
                <table className="w-full min-w-[54rem] text-left text-sm">
                    <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-5 py-3">User</th><th className="px-4 py-3">Email</th><th className="px-4 py-3">Verification</th><th className="px-4 py-3">Plan</th><th className="px-4 py-3">Registered</th><th className="px-5 py-3 text-right">Actions</th></tr></thead>
                    <tbody className="divide-y">{users.data.map(user => <tr key={user.id} className="align-middle">
                        <th scope="row" className="max-w-64 px-5 py-4"><span className="block truncate font-semibold text-slate-950" title={user.name}>{user.name}</span>{user.isAdmin && <span className="mt-1 block text-xs font-medium text-brand-ink">Administrator</span>}</th>
                        <td className="max-w-72 px-4 py-4"><span className="block truncate text-slate-600" title={user.email}>{user.email}</span></td>
                        <td className="px-4 py-4">{user.emailVerified ? <StatusBadge tone="green">Verified</StatusBadge> : <StatusBadge tone="amber">Unverified</StatusBadge>}</td>
                        <td className="px-4 py-4">{user.effectivePlan === 'pro' ? <StatusBadge tone="blue">Pro</StatusBadge> : <StatusBadge tone="slate">Free</StatusBadge>}</td>
                        <td className="whitespace-nowrap px-4 py-4 text-slate-600">{user.createdAt ? displayDate.format(new Date(user.createdAt)) : 'Unavailable'}</td>
                        <td className="px-5 py-4 text-right"><Link href={`/admin/users/${user.id}`} aria-label={`View user ${user.name}`} className="inline-flex min-h-10 items-center rounded-lg px-3 font-semibold text-brand-ink hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary">View user</Link></td>
                    </tr>)}</tbody>
                </table>
            </div>}
            {users.last_page > 1 && <nav aria-label="User pagination" className="flex flex-wrap items-center justify-between gap-3 border-t px-5 py-4">
                <p className="text-sm text-slate-600">Page {users.current_page} of {users.last_page}</p>
                <div className="flex flex-wrap gap-2">{users.links.map((link, index) => link.url
                    ? <Link key={`${link.label}-${index}`} href={link.url} preserveScroll aria-current={link.active ? 'page' : undefined} className={`grid min-h-10 min-w-10 place-items-center rounded-lg border px-3 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary ${link.active ? 'border-brand-secondary bg-brand-secondary text-white' : 'border-slate-300 text-slate-700 hover:bg-slate-50'}`}>{paginationLabel(link.label)}</Link>
                    : <span key={`${link.label}-${index}`} aria-disabled="true" className="grid min-h-10 min-w-10 place-items-center rounded-lg border border-slate-200 px-3 text-sm text-slate-400">{paginationLabel(link.label)}</span> )}</div>
            </nav>}
        </section>
    </AdminLayout>;
}
