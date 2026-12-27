import {Link, useForm, usePage} from '@inertiajs/react';
import {ArrowLeft, BadgeCheck, Gift, ShieldCheck, UserRound, X} from '@/components/icons';
import {useEffect, useMemo, useRef, useState, type ReactNode} from 'react';
import {AdminButton, AdminNotice, AdminPageHeader, SectionCard, SummaryCard, SummaryStrip, type AdminTone} from '@/components/admin/admin-ui';
import {StatusBadge, type StatusTone} from '@/components/admin/status-badge';
import {Field} from '@/components/ui/field';
import {SelectField} from '@/components/ui/select-field';
import {Textarea} from '@/components/ui/textarea';
import {AdminLayout} from '@/layouts/admin-layout';
import type {AdminIdentity} from '@/types';

type ManagedUser = {id: number; name: string; email: string; emailVerified: boolean; emailVerifiedAt: string | null; isAdmin: boolean; createdAt: string | null; updatedAt: string | null};
type CurrentPlan = {code: 'free' | 'pro'; source: string; expiresAt: string | null};
type Grant = {id: number; plan: string; source: string; startsAt: string; expiresAt: string | null; revokedAt: string | null; reason: string | null; revocationReason: string | null; createdBy: {id: number; name: string} | null; revokedBy: {id: number; name: string} | null};
type Audit = {id: number; grantId: number; action: string; actor: {id: number; name: string} | null; reason: string | null; occurredAt: string};

const displayDateTime = new Intl.DateTimeFormat('en', {dateStyle: 'medium', timeStyle: 'short'});
const durations: Record<string, string> = {'7_days': '7 days', '30_days': '30 days', '90_days': '90 days', '1_year': '1 year', indefinite: 'Indefinite'};
const formatDate = (value: string | null) => value ? displayDateTime.format(new Date(value)) : 'Unavailable';

function grantState(grant: Grant): {label: string; tone: StatusTone} {
    if (grant.revokedAt) {
        return {label: 'Revoked', tone: 'rose'};
    }

    if (grant.expiresAt && new Date(grant.expiresAt) <= new Date()) {
        return {label: 'Expired', tone: 'amber'};
    }

    return {label: 'Active', tone: 'green'};
}

function ConfirmationDialog({open, title, description, confirmLabel, busy, danger = false, onCancel, onConfirm, children}: {
    open: boolean; title: string; description: string; confirmLabel: string; busy: boolean; danger?: boolean; onCancel: () => void; onConfirm: () => void; children?: ReactNode;
}) {
    const cancelButton = useRef<HTMLButtonElement>(null);
    useEffect(() => {
        if (!open) return;
        cancelButton.current?.focus();
        const close = (event: KeyboardEvent) => event.key === 'Escape' && onCancel();
        document.addEventListener('keydown', close);
        return () => document.removeEventListener('keydown', close);
    }, [open, onCancel]);
    if (!open) return null;

    return <div className="fixed inset-0 z-50 grid place-items-center p-4">
        <button type="button" aria-label="Close confirmation" className="absolute inset-0 bg-black/50" onClick={onCancel}/>
        <section role="dialog" aria-modal="true" aria-labelledby="confirmation-title" aria-describedby="confirmation-description" className="relative w-full max-w-lg rounded-2xl border border-[var(--admin-border)] bg-[var(--admin-panel)] p-5 shadow-[var(--admin-shadow-pop)] sm:p-6">
            <button type="button" onClick={onCancel} aria-label="Close confirmation" className="absolute right-3 top-3 grid size-9 place-items-center rounded-lg text-[var(--admin-text-muted)] transition hover:bg-[var(--admin-panel-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--admin-focus)]"><X aria-hidden="true" size={18}/></button>
            <h2 id="confirmation-title" className="pr-10 text-lg font-semibold tracking-[-0.01em] text-[var(--admin-text)]">{title}</h2>
            <p id="confirmation-description" className="mt-1.5 text-[13px] leading-6 text-[var(--admin-text-muted)]">{description}</p>
            {children}
            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <AdminButton ref={cancelButton} type="button" variant="outline" onClick={onCancel}>Cancel</AdminButton>
                <AdminButton type="button" disabled={busy} onClick={onConfirm} variant={danger ? 'danger' : 'primary'}>{busy ? 'Working…' : confirmLabel}</AdminButton>
            </div>
        </section>
    </div>;
}

export default function UserShow({admin, managedUser, currentPlan, grants, auditHistory}: {admin: AdminIdentity; managedUser: ManagedUser; currentPlan: CurrentPlan; grants: Grant[]; auditHistory: Audit[]}) {
    const {status} = usePage<{status?: string}>().props;
    const grantForm = useForm({duration: '30_days', reason: ''});
    const revokeForm = useForm({reason: ''});
    const [confirmGrant, setConfirmGrant] = useState(false);
    const [grantToRevoke, setGrantToRevoke] = useState<Grant | null>(null);
    const activeGrant = grants.find(grant => !grant.revokedAt && new Date(grant.startsAt) <= new Date() && (!grant.expiresAt || new Date(grant.expiresAt) > new Date()));
    const activeGrantCount = grants.filter(grant => grantState(grant).label === 'Active').length;
    const expectedExpiration = useMemo(() => {
        if (grantForm.data.duration === 'indefinite') return 'No expiration';
        const date = new Date();
        if (grantForm.data.duration === '7_days') date.setUTCDate(date.getUTCDate() + 7);
        if (grantForm.data.duration === '30_days') date.setUTCDate(date.getUTCDate() + 30);
        if (grantForm.data.duration === '90_days') date.setUTCDate(date.getUTCDate() + 90);
        if (grantForm.data.duration === '1_year') date.setUTCFullYear(date.getUTCFullYear() + 1);
        return displayDateTime.format(date);
    }, [grantForm.data.duration]);

    const submitGrant = () => grantForm.post(`/admin/users/${managedUser.id}/plan-grants`, {preserveScroll: true, onSuccess: () => {setConfirmGrant(false); grantForm.reset();}});
    const submitRevocation = () => {
        if (!grantToRevoke) return;
        revokeForm.post(`/admin/users/${managedUser.id}/plan-grants/${grantToRevoke.id}/revoke`, {preserveScroll: true, onSuccess: () => {setGrantToRevoke(null); revokeForm.reset();}});
    };

    const planTone: AdminTone = currentPlan.code === 'pro' ? 'violet' : 'neutral';
    const verificationTone: AdminTone = managedUser.emailVerified ? 'green' : 'amber';
    const roleTone: AdminTone = managedUser.isAdmin ? 'violet' : 'neutral';

    return <AdminLayout admin={admin} title="User details">
        <AdminPageHeader
            title={managedUser.name}
            description="Account details, verification, and administrative Pro access."
            actions={<AdminButton asChild variant="outline"><Link href="/admin/users"><ArrowLeft aria-hidden="true" size={15}/>All users</Link></AdminButton>}
        />

        <AdminNotice status={status} className="mt-4"/>

        <SummaryStrip className="mt-4">
            <SummaryCard label="Current plan" value={currentPlan.code === 'pro' ? 'Pro' : 'Free'} note={currentPlan.code === 'pro' ? (currentPlan.expiresAt ? `Expires ${formatDate(currentPlan.expiresAt)}` : 'No scheduled expiration') : 'No active Pro entitlement'} icon={ShieldCheck} tone={planTone}/>
            <SummaryCard label="Email verification" value={managedUser.emailVerified ? 'Verified' : 'Unverified'} note={managedUser.emailVerifiedAt ? `Verified ${formatDate(managedUser.emailVerifiedAt)}` : 'No verification recorded'} icon={BadgeCheck} tone={verificationTone}/>
            <SummaryCard label="Account role" value={managedUser.isAdmin ? 'Admin' : 'Member'} note={managedUser.isAdmin ? 'Can access the admin workspace' : 'Standard registered account'} icon={UserRound} tone={roleTone}/>
            <SummaryCard label="Grant records" value={grants.length.toLocaleString()} note={`${activeGrantCount} currently active`} icon={Gift} tone={activeGrantCount > 0 ? 'green' : 'neutral'}/>
        </SummaryStrip>

        <div className="mt-3 grid gap-3 xl:grid-cols-[minmax(0,1fr)_22rem]">
            <SectionCard headingId="account-heading" title="Account information" description="Identity and registration details for this user." bodyClassName="p-4 sm:p-5">
                <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
                    <AccountField label="User ID" value={managedUser.id}/>
                    <AccountField label="Name" value={managedUser.name}/>
                    <AccountField label="Email" value={managedUser.email} breakAll/>
                    <AccountField label="Administrator" value={managedUser.isAdmin ? 'Yes' : 'No'}/>
                    <AccountField label="Registered" value={formatDate(managedUser.createdAt)}/>
                    <AccountField label="Last account update" value={formatDate(managedUser.updatedAt)}/>
                </dl>
            </SectionCard>

            <aside className="xl:sticky xl:top-[4.25rem] xl:self-start">
                <SectionCard headingId="pro-access-heading" title="Pro access management" description="Grant administrative access only. No payment is collected." bodyClassName="p-4">
                    {activeGrant
                        ? <div data-tone="green" className="rounded-lg border border-[var(--admin-tone-border)] bg-[var(--admin-tone-bg)] p-3 text-xs text-[var(--admin-tone-text)]">
                            <div className="flex items-center justify-between gap-3">
                                <p className="font-semibold">Active Pro grant #{activeGrant.id}</p>
                                <StatusBadge tone="green" dot>Active</StatusBadge>
                            </div>
                            <p className="mt-1.5">{activeGrant.expiresAt ? `Expires ${formatDate(activeGrant.expiresAt)}` : 'No expiration'}</p>
                            <AdminButton type="button" variant="outline" size="sm" onClick={() => setGrantToRevoke(activeGrant)} className="mt-3 text-[var(--admin-tone-text)]">Revoke this grant</AdminButton>
                        </div>
                        : <form onSubmit={event => {event.preventDefault(); setConfirmGrant(true);}} className="grid gap-4">
                            <SelectField label="Access duration" id="grant-duration" value={grantForm.data.duration} onValueChange={value => grantForm.setData('duration', value)} options={[
                                {value: '7_days', label: '7 days'},
                                {value: '30_days', label: '30 days'},
                                {value: '90_days', label: '90 days'},
                                {value: '1_year', label: '1 year'},
                                {value: 'indefinite', label: 'Indefinite'},
                            ]} triggerClassName="h-10 min-h-0 py-1.5 text-[13px]"/>
                            <Field label="Administrative reason (optional)" htmlFor="grant-reason"><Textarea id="grant-reason" value={grantForm.data.reason} onChange={event => grantForm.setData('reason', event.target.value)} maxLength={500} rows={4} placeholder="Internal testing, customer support…" className="min-h-0 text-[13px]"/></Field>
                            {grantForm.errors.duration && <p role="alert" className="text-xs font-medium text-[var(--admin-chart-danger)]">{grantForm.errors.duration}</p>}
                            {grantForm.errors.reason && <p role="alert" className="text-xs font-medium text-[var(--admin-chart-danger)]">{grantForm.errors.reason}</p>}
                            <AdminButton type="submit">Review Pro grant</AdminButton>
                        </form>}
                </SectionCard>
            </aside>
        </div>

        <SectionCard
            className="mt-3"
            headingId="grant-history-heading"
            title="Plan grant history"
            description="Administrative entitlement records are retained after revocation or expiration."
            actions={<span className="text-[11px] text-[var(--admin-text-muted)]">{grants.length} {grants.length === 1 ? 'record' : 'records'}</span>}
        >
            {grants.length === 0
                ? <p className="px-4 py-6 text-xs text-[var(--admin-text-muted)] sm:px-5">No plan grants recorded.</p>
                : <div className="admin-table-scroll">
                    <table className="admin-table min-w-[60rem] text-left">
                        <thead>
                            <tr><th>Grant</th><th>Started</th><th>Expiration</th><th>Status</th><th>Created by</th><th>Reason</th></tr>
                        </thead>
                        <tbody>{grants.map(grant => {
                            const state = grantState(grant);

                            return <tr key={grant.id}>
                                <th scope="row"><span className="font-medium">Pro #{grant.id}</span><span className="mt-0.5 block text-[11px] font-normal text-[var(--admin-text-muted)]">{grant.source}</span></th>
                                <td className="whitespace-nowrap text-xs text-[var(--admin-text-muted)]">{formatDate(grant.startsAt)}</td>
                                <td className="whitespace-nowrap text-xs text-[var(--admin-text-muted)]">{grant.expiresAt ? formatDate(grant.expiresAt) : 'No expiration'}</td>
                                <td><StatusBadge tone={state.tone} dot>{state.label}{grant.revokedAt ? ` · ${formatDate(grant.revokedAt)}` : ''}</StatusBadge></td>
                                <td className="whitespace-nowrap text-xs">{grant.createdBy?.name ?? 'System / CLI'}</td>
                                <td className="max-w-80"><span className="block break-words text-xs text-[var(--admin-text-muted)]">{grant.reason ?? 'No reason provided'}</span></td>
                            </tr>;
                        })}</tbody>
                    </table>
                </div>}
        </SectionCard>

        <SectionCard className="mt-3" headingId="audit-history-heading" title="Administrative plan-change history" description="A chronological audit trail of grants and revocations." bodyClassName="p-4 sm:p-5">
            {auditHistory.length === 0
                ? <p className="text-xs text-[var(--admin-text-muted)]">No administrative plan changes recorded.</p>
                : <ol className="ml-1 border-l border-[var(--admin-border)]">
                    {auditHistory.map(audit => <li key={audit.id} className="relative pb-4 pl-4 last:pb-0">
                        <span aria-hidden="true" className={`absolute -left-[3.5px] top-1.5 size-1.5 rounded-full ${audit.action === 'plan_grant.created' ? 'bg-[var(--admin-chart-success)]' : 'bg-[var(--admin-chart-danger)]'}`}/>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-[13px] font-medium text-[var(--admin-text)]">{audit.action === 'plan_grant.created' ? 'Pro grant created' : 'Pro grant revoked'} <span className="font-normal text-[var(--admin-text-muted)]">#{audit.grantId}</span></p>
                            <time className="text-[11px] text-[var(--admin-text-muted)]">{formatDate(audit.occurredAt)}</time>
                        </div>
                        <p className="mt-0.5 text-[11px] text-[var(--admin-text-muted)]">Actor: {audit.actor?.name ?? 'System / CLI'}</p>
                        {audit.reason && <p className="mt-0.5 break-words text-xs text-[var(--admin-text-secondary)]">Reason: {audit.reason}</p>}
                    </li>)}
                </ol>}
        </SectionCard>

        <ConfirmationDialog open={confirmGrant} title="Confirm Pro access" description={`Grant Pro access to ${managedUser.name}. This is an administrative entitlement and does not collect payment.`} confirmLabel="Grant Pro access" busy={grantForm.processing} onCancel={() => setConfirmGrant(false)} onConfirm={submitGrant}><dl className="mt-4 rounded-lg border border-[var(--admin-border)] bg-[var(--admin-panel-muted)] p-3.5 text-xs"><div className="flex justify-between gap-4"><dt className="text-[var(--admin-text-muted)]">Plan</dt><dd className="font-semibold text-[var(--admin-text)]">Pro</dd></div><div className="mt-2 flex justify-between gap-4"><dt className="text-[var(--admin-text-muted)]">Duration</dt><dd className="font-semibold text-[var(--admin-text)]">{durations[grantForm.data.duration]}</dd></div><div className="mt-2 flex justify-between gap-4"><dt className="text-[var(--admin-text-muted)]">Expected expiration</dt><dd className="text-right font-semibold text-[var(--admin-text)]">{expectedExpiration}</dd></div></dl></ConfirmationDialog>
        <ConfirmationDialog open={grantToRevoke !== null} title="Confirm Pro revocation" description={`Revoke grant #${grantToRevoke?.id} for ${managedUser.name}. Their effective plan will be recalculated and another active grant may keep them on Pro.`} confirmLabel="Revoke Pro access" busy={revokeForm.processing} danger onCancel={() => {setGrantToRevoke(null); revokeForm.reset();}} onConfirm={submitRevocation}><Field label="Revocation reason (optional)" htmlFor="revoke-reason" className="mt-4"><Textarea id="revoke-reason" value={revokeForm.data.reason} onChange={event => revokeForm.setData('reason', event.target.value)} maxLength={500} rows={3} className="min-h-0 text-[13px]"/></Field>{revokeForm.errors.reason && <p role="alert" className="mt-2 text-xs text-[var(--admin-chart-danger)]">{revokeForm.errors.reason}</p>}</ConfirmationDialog>
    </AdminLayout>;
}

function AccountField({label, value, breakAll = false}: {label: string; value: ReactNode; breakAll?: boolean}) {
    return <div className="min-w-0">
        <dt className="text-[11px] font-medium text-[var(--admin-text-muted)]">{label}</dt>
        <dd className={`mt-1 text-[13px] font-medium text-[var(--admin-text)] ${breakAll ? 'break-all' : 'break-words'}`}>{value}</dd>
    </div>;
}
