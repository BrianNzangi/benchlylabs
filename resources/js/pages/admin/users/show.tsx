import {Link, useForm, usePage} from '@inertiajs/react';
import {ArrowLeft, ShieldCheck, X} from '@/components/icons';
import {useEffect, useMemo, useRef, useState, type ReactNode} from 'react';
import {AdminPageHeader} from '@/components/admin/admin-page-header';
import {Button} from '@/components/ui/button';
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
        <section role="dialog" aria-modal="true" aria-labelledby="confirmation-title" aria-describedby="confirmation-description" className="relative w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
            <button type="button" onClick={onCancel} aria-label="Close confirmation" className="absolute right-3 top-3 grid size-10 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-brand-secondary"><X aria-hidden="true" size={19}/></button>
            <h2 id="confirmation-title" className="pr-10 text-lg font-bold text-brand-heading">{title}</h2>
            <p id="confirmation-description" className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
            {children}
            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <Button ref={cancelButton} type="button" variant="outline" onClick={onCancel}>Cancel</Button>
                <Button type="button" disabled={busy} onClick={onConfirm} className={danger ? 'bg-rose-700 hover:bg-rose-800' : ''}>{busy ? 'Working…' : confirmLabel}</Button>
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

    return <AdminLayout admin={admin} title="User Details">
        <Link href="/admin/users" className="inline-flex min-h-10 items-center gap-2 rounded-lg text-sm font-semibold text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary"><ArrowLeft aria-hidden="true" size={17}/>Back to users</Link>
        <div className="mt-4"><AdminPageHeader title={managedUser.name}>User Details</AdminPageHeader></div>
        {status && <div role="status" className="mt-5 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">{status}</div>}

        <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
            <div className="grid gap-6">
                <section className="rounded-xl border bg-white p-5"><h2 className="font-semibold text-brand-heading">Account Information</h2><dl className="mt-4 grid gap-4 sm:grid-cols-2">
                    <div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">User ID</dt><dd className="mt-1 text-sm text-brand-strong">{managedUser.id}</dd></div>
                    <div className="min-w-0"><dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Name</dt><dd className="mt-1 break-words text-sm text-brand-strong">{managedUser.name}</dd></div>
                    <div className="min-w-0"><dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Email</dt><dd className="mt-1 break-all text-sm text-brand-strong">{managedUser.email}</dd></div>
                    <div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Administrator</dt><dd className="mt-1 text-sm text-brand-strong">{managedUser.isAdmin ? 'Yes' : 'No'}</dd></div>
                    <div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Registered</dt><dd className="mt-1 text-sm text-brand-strong">{formatDate(managedUser.createdAt)}</dd></div>
                    <div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Last account update</dt><dd className="mt-1 text-sm text-brand-strong">{formatDate(managedUser.updatedAt)}</dd></div>
                </dl></section>
                <section className="rounded-xl border bg-white p-5"><h2 className="font-semibold text-brand-heading">Email Verification</h2><p className="mt-3 text-sm font-semibold text-brand-strong">{managedUser.emailVerified ? 'Verified' : 'Unverified'}</p><p className="mt-1 text-sm text-slate-600">{managedUser.emailVerifiedAt ? `Verified ${formatDate(managedUser.emailVerifiedAt)}` : 'This user has not verified their email address.'}</p></section>
                <section className="rounded-xl border bg-white p-5"><div className="flex items-start gap-3"><ShieldCheck aria-hidden="true" size={22} className="mt-0.5 text-brand-ink"/><div><h2 className="font-semibold text-brand-heading">Current Plan</h2><p className="mt-2 text-lg font-bold text-brand-strong">{currentPlan.code === 'pro' ? 'Pro' : 'Free'}</p><p className="mt-1 text-sm text-slate-600">{currentPlan.code === 'pro' ? (currentPlan.expiresAt ? `Administrator-issued access expires ${formatDate(currentPlan.expiresAt)}.` : 'Administrator-issued access has no scheduled expiration.') : 'No active Pro entitlement.'}</p></div></div></section>
            </div>

            <section className="h-fit rounded-xl border border-brand-secondary/30 bg-white p-5 xl:sticky xl:top-24"><h2 className="font-semibold text-brand-heading">Pro Access Management</h2><p className="mt-1 text-sm leading-6 text-slate-600">Grant administrative access only. No payment is collected.</p>
                {activeGrant ? <div className="mt-5 rounded-lg bg-brand-soft p-4 text-sm text-brand-ink"><p className="font-semibold">Active Pro grant #{activeGrant.id}</p><p className="mt-1">{activeGrant.expiresAt ? `Expires ${formatDate(activeGrant.expiresAt)}` : 'No expiration'}</p><Button type="button" variant="outline" onClick={() => setGrantToRevoke(activeGrant)} className="mt-4 border-rose-300 text-rose-700 hover:bg-rose-50">Revoke this grant</Button></div> : <form onSubmit={event => {event.preventDefault(); setConfirmGrant(true);}} className="mt-5 grid gap-4">
                    <SelectField label="Access duration" id="grant-duration" value={grantForm.data.duration} onValueChange={value => grantForm.setData('duration', value)} options={[
                        {value: '7_days', label: '7 days'},
                        {value: '30_days', label: '30 days'},
                        {value: '90_days', label: '90 days'},
                        {value: '1_year', label: '1 year'},
                        {value: 'indefinite', label: 'Indefinite'},
                    ]}/>
                    <Field label="Administrative reason (optional)" htmlFor="grant-reason"><Textarea id="grant-reason" value={grantForm.data.reason} onChange={event => grantForm.setData('reason', event.target.value)} maxLength={500} rows={4} placeholder="Internal testing, customer support…"/></Field>
                    {grantForm.errors.duration && <p role="alert" className="text-sm font-medium text-rose-700">{grantForm.errors.duration}</p>}
                    {grantForm.errors.reason && <p role="alert" className="text-sm font-medium text-rose-700">{grantForm.errors.reason}</p>}
                    <Button type="submit">Review Pro grant</Button>
                </form>}
            </section>
        </div>

        <section className="mt-6 overflow-hidden rounded-xl border bg-white"><div className="border-b p-5"><h2 className="font-semibold text-brand-heading">Plan Grant History</h2><p className="mt-1 text-sm text-slate-600">Administrative entitlement records are retained after revocation or expiration.</p></div>{grants.length === 0 ? <p className="p-5 text-sm text-slate-500">No plan grants recorded.</p> : <div className="overflow-x-auto"><table className="w-full min-w-[58rem] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-5 py-3">Grant</th><th className="px-4 py-3">Started</th><th className="px-4 py-3">Expiration</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Created by</th><th className="px-5 py-3">Reason</th></tr></thead><tbody className="divide-y">{grants.map(grant => <tr key={grant.id}><th scope="row" className="px-5 py-4">Pro #{grant.id}<span className="block text-xs font-normal text-slate-500">{grant.source}</span></th><td className="whitespace-nowrap px-4 py-4">{formatDate(grant.startsAt)}</td><td className="whitespace-nowrap px-4 py-4">{grant.expiresAt ? formatDate(grant.expiresAt) : 'No expiration'}</td><td className="px-4 py-4">{grant.revokedAt ? `Revoked ${formatDate(grant.revokedAt)}` : new Date(grant.expiresAt ?? '9999-01-01') <= new Date() ? 'Expired' : 'Active'}</td><td className="px-4 py-4">{grant.createdBy?.name ?? 'System / CLI'}</td><td className="max-w-80 px-5 py-4 break-words text-slate-600">{grant.reason ?? 'No reason provided'}</td></tr>)}</tbody></table></div>}</section>

        <section className="mt-6 rounded-xl border bg-white p-5"><h2 className="font-semibold text-brand-heading">Administrative Plan-Change History</h2>{auditHistory.length === 0 ? <p className="mt-3 text-sm text-slate-500">No administrative plan changes recorded.</p> : <ol className="mt-4 grid gap-3">{auditHistory.map(audit => <li key={audit.id} className="rounded-lg border p-4 text-sm"><div className="flex flex-wrap justify-between gap-2"><p className="font-semibold text-brand-strong">{audit.action === 'plan_grant.created' ? 'Pro grant created' : 'Pro grant revoked'} <span className="font-normal text-slate-500">#{audit.grantId}</span></p><time className="text-slate-500">{formatDate(audit.occurredAt)}</time></div><p className="mt-1 text-slate-600">Actor: {audit.actor?.name ?? 'System / CLI'}</p>{audit.reason && <p className="mt-1 break-words text-slate-600">Reason: {audit.reason}</p>}</li>)}</ol>}</section>

        <ConfirmationDialog open={confirmGrant} title="Confirm Pro access" description={`Grant Pro access to ${managedUser.name}. This is an administrative entitlement and does not collect payment.`} confirmLabel="Grant Pro access" busy={grantForm.processing} onCancel={() => setConfirmGrant(false)} onConfirm={submitGrant}><dl className="mt-4 rounded-lg bg-slate-50 p-4 text-sm"><div className="flex justify-between gap-4"><dt>Plan</dt><dd className="font-semibold">Pro</dd></div><div className="mt-2 flex justify-between gap-4"><dt>Duration</dt><dd className="font-semibold">{durations[grantForm.data.duration]}</dd></div><div className="mt-2 flex justify-between gap-4"><dt>Expected expiration</dt><dd className="text-right font-semibold">{expectedExpiration}</dd></div></dl></ConfirmationDialog>
        <ConfirmationDialog open={grantToRevoke !== null} title="Confirm Pro revocation" description={`Revoke grant #${grantToRevoke?.id} for ${managedUser.name}. Their effective plan will be recalculated and another active grant may keep them on Pro.`} confirmLabel="Revoke Pro access" busy={revokeForm.processing} danger onCancel={() => {setGrantToRevoke(null); revokeForm.reset();}} onConfirm={submitRevocation}><Field label="Revocation reason (optional)" htmlFor="revoke-reason" className="mt-4"><Textarea id="revoke-reason" value={revokeForm.data.reason} onChange={event => revokeForm.setData('reason', event.target.value)} maxLength={500} rows={3}/></Field>{revokeForm.errors.reason && <p role="alert" className="mt-2 text-sm text-rose-700">{revokeForm.errors.reason}</p>}</ConfirmationDialog>
    </AdminLayout>;
}
