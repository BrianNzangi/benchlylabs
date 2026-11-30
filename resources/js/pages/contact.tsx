import {Link, useForm} from '@inertiajs/react';
import {CheckCircle2, Clock3, Mail, ShieldCheck, X} from '@/components/icons';
import {useEffect, useRef, useState, type FormEvent} from 'react';
import {SiteContainer} from '@/components/layout/site-container';
import {SeoHead} from '@/components/seo-head';
import {Button} from '@/components/ui/button';
import {Field} from '@/components/ui/field';
import {Input} from '@/components/ui/input';
import {SelectField} from '@/components/ui/select-field';
import {Textarea} from '@/components/ui/textarea';
import {AppLayout} from '@/layouts/app-layout';
import type {Seo} from '@/types';

const SUCCESS_DISMISS_SECONDS = 5;

type ContactFormData = {
    name: string;
    email: string;
    subject: string;
    message: string;
    consent: boolean;
    website: string;
    started_at: number;
};

export default function Contact({seo, subjects}: {seo: Seo; subjects: string[]}) {
    const [startedAt] = useState(() => Date.now());
    const [successMessage, setSuccessMessage] = useState('');
    const [successOpen, setSuccessOpen] = useState(false);
    const [secondsLeft, setSecondsLeft] = useState(SUCCESS_DISMISS_SECONDS);
    const closeButton = useRef<HTMLButtonElement>(null);
    const form = useForm<ContactFormData>({
        name: '',
        email: '',
        subject: '',
        message: '',
        consent: false,
        website: '',
        started_at: startedAt,
    });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.post('/contact', {
            preserveScroll: true,
            onSuccess: page => {
                setSuccessMessage((page.props as {status?: string}).status ?? 'Thanks — your message has been sent.');
                setSecondsLeft(SUCCESS_DISMISS_SECONDS);
                setSuccessOpen(true);
                form.reset();
                form.setData('started_at', Date.now());
            },
        });
    };

    const dismissSuccess = () => setSuccessOpen(false);
    const generalError = (form.errors as Record<string, string | undefined>).form;
    const canSubmit = form.data.name.trim() !== ''
        && form.data.email.trim() !== ''
        && form.data.subject !== ''
        && form.data.message.trim() !== ''
        && form.data.consent;

    useEffect(() => {
        if (!successOpen) {
            return;
        }

        closeButton.current?.focus();
        setSecondsLeft(SUCCESS_DISMISS_SECONDS);
        const interval = window.setInterval(() => setSecondsLeft(current => Math.max(0, current - 1)), 1000);
        const closeOnEscape = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setSuccessOpen(false);
            }
        };

        document.addEventListener('keydown', closeOnEscape);

        return () => {
            window.clearInterval(interval);
            document.removeEventListener('keydown', closeOnEscape);
        };
    }, [successOpen, successMessage]);

    useEffect(() => {
        if (successOpen && secondsLeft === 0) {
            setSuccessOpen(false);
        }
    }, [secondsLeft, successOpen]);

    return <AppLayout>
        <SeoHead seo={seo}/>
        <section className="bg-(--background)">
            <SiteContainer className="py-10 sm:py-14">
                <div className="mx-auto max-w-2xl text-center">
                    <h1 className="mt-2 text-3xl font-bold tracking-tight text-brand-heading sm:text-4xl">Contact us</h1>
                    <p className="mt-3 text-base leading-7 text-slate-600">Questions about a tool, feedback on the site, or a privacy request? Send a message and it will reach our inbox.</p>
                </div>

                <div className="mx-auto mt-8 grid max-w-5xl gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
                    <section aria-labelledby="contact-form-heading" className="rounded-xl border bg-white p-5 sm:p-6">
                        <h2 id="contact-form-heading" className="text-lg font-bold text-brand-heading">Send a message</h2>
                        <p className="mt-1 text-sm text-slate-600">Fields marked with an asterisk are required.</p>

                        {generalError && <p role="alert" className="mt-5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800">{generalError}</p>}

                        <form onSubmit={submit} className="mt-5 grid gap-5">
                            <div className="hidden" aria-hidden="true">
                                <label htmlFor="website">Website</label>
                                <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" value={form.data.website} onChange={event => form.setData('website', event.target.value)}/>
                            </div>

                            <div className="grid gap-5 sm:grid-cols-2">
                                <Field label="Name *" htmlFor="contact-name" error={form.errors.name}>
                                    <Input id="contact-name" value={form.data.name} onChange={event => form.setData('name', event.target.value)} required maxLength={120} autoComplete="name" placeholder="Your name"/>
                                </Field>
                                <Field label="Email *" htmlFor="contact-email" error={form.errors.email}>
                                    <Input id="contact-email" type="email" value={form.data.email} onChange={event => form.setData('email', event.target.value)} required maxLength={254} autoComplete="email" placeholder="you@example.com"/>
                                </Field>
                            </div>

                            <SelectField id="contact-subject" label="Subject *" value={form.data.subject} onValueChange={value => form.setData('subject', value)} options={subjects.map(subject => ({value: subject, label: subject}))} placeholder="Choose a subject" error={form.errors.subject}/>

                            <Field label="Message *" htmlFor="contact-message" error={form.errors.message} hint={`${form.data.message.length}/5000 · Attachments are not supported.`}>
                                <Textarea id="contact-message" value={form.data.message} onChange={event => form.setData('message', event.target.value)} required maxLength={5000} rows={8} placeholder="Tell us what you need help with."/>
                            </Field>

                            <div>
                                <div className="flex items-start gap-3">
                                    <input id="contact-consent" type="checkbox" checked={form.data.consent} onChange={event => form.setData('consent', event.target.checked)} className="mt-0.5 size-4 rounded border-slate-300 accent-brand-secondary"/>
                                    <label htmlFor="contact-consent" className="text-sm leading-6 text-slate-700">I agree to the <Link href="/pages/privacy-policy" className="font-semibold text-[var(--link)] underline underline-offset-2">privacy policy</Link> and understand my message will be stored so it can be answered. *</label>
                                </div>
                                {form.errors.consent && <p role="alert" className="mt-1.5 text-sm font-medium text-rose-700">{form.errors.consent}</p>}
                            </div>

                            <div>
                                <Button type="submit" disabled={form.processing || !canSubmit} className="w-full sm:w-auto">{form.processing ? 'Sending…' : 'Send message'}</Button>
                            </div>
                        </form>
                    </section>

                    <aside className="grid gap-4 self-start">
                        <section aria-labelledby="contact-response-heading" className="rounded-xl border bg-white p-5">
                            <h2 id="contact-response-heading" className="flex items-center gap-2 font-semibold text-brand-heading"><Clock3 aria-hidden="true" size={18}/>Response time</h2>
                            <p className="mt-2 text-sm leading-6 text-slate-600">We usually reply within two business days. Messages are reviewed in the order they arrive.</p>
                        </section>
                        <section aria-labelledby="contact-privacy-heading" className="rounded-xl border bg-white p-5">
                            <h2 id="contact-privacy-heading" className="flex items-center gap-2 font-semibold text-brand-heading"><ShieldCheck aria-hidden="true" size={18}/>Privacy and legal</h2>
                            <p className="mt-2 text-sm leading-6 text-slate-600">For how messages are stored and how long they are kept, read our <Link href="/pages/privacy-policy" className="font-semibold text-[var(--link)] underline underline-offset-2">privacy policy</Link> and <Link href="/pages/terms-of-use" className="font-semibold text-[var(--link)] underline underline-offset-2">terms of use</Link>.</p>
                        </section>
                        <section aria-labelledby="contact-attachments-heading" className="rounded-xl border bg-white p-5">
                            <h2 id="contact-attachments-heading" className="flex items-center gap-2 font-semibold text-brand-heading"><Mail aria-hidden="true" size={18}/>No attachments</h2>
                            <p className="mt-2 text-sm leading-6 text-slate-600">The contact form cannot accept files. Describe the issue instead, and we will tell you if a file is needed.</p>
                        </section>
                    </aside>
                </div>
            </SiteContainer>
        </section>

        {successOpen && <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-950/50" aria-hidden="true" onClick={dismissSuccess}/>
            <div role="dialog" aria-modal="true" aria-labelledby="contact-success-title" aria-describedby="contact-success-message" className="relative w-full max-w-sm overflow-hidden rounded-2xl border bg-white shadow-xl">
                <button ref={closeButton} type="button" onClick={dismissSuccess} aria-label="Close message" className="absolute right-3 top-3 grid size-8 place-items-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary"><X aria-hidden="true" size={17}/></button>

                <div className="px-6 pt-7 text-center">
                    <span className="mx-auto grid size-12 place-items-center rounded-full bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100"><CheckCircle2 aria-hidden="true" size={24}/></span>
                    <h2 id="contact-success-title" className="mt-4 text-lg font-semibold tracking-tight text-brand-heading">Message received</h2>
                    <p id="contact-success-message" role="status" aria-live="polite" className="mx-auto mt-2 max-w-xs text-sm leading-6 text-slate-600">{successMessage}</p>
                </div>

                <div className="mt-6 border-t bg-slate-50 px-6 py-4 text-center">
                    <p aria-hidden="true" className="text-xs font-medium tabular-nums text-slate-500">Closing in {secondsLeft}s</p>
                    <div aria-hidden="true" className="mx-auto mt-2 h-1 w-40 overflow-hidden rounded-full bg-slate-200">
                        <span className="block h-full rounded-full bg-emerald-600 transition-[width] duration-1000 ease-linear" style={{width: `${(secondsLeft / SUCCESS_DISMISS_SECONDS) * 100}%`}}/>
                    </div>
                    <Button size="sm" variant="outline" className="mt-4" onClick={dismissSuccess}>Close</Button>
                </div>
            </div>
        </div>}
    </AppLayout>;
}
