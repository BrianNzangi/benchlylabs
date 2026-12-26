import {Link, useForm} from '@inertiajs/react';
import {CheckCircle2, Message01, Send, Star, X} from '@/components/icons';
import {Button} from '@/components/ui/button';
import {Textarea} from '@/components/ui/textarea';
import {track} from '@/lib/analytics';
import {cn} from '@/lib/utils';
import {useEffect, useState} from 'react';
import {createPortal} from 'react-dom';

const ratings = [1, 2, 3, 4, 5] as const;

export function ToolFeedbackWidget({toolId}: {toolId: string}) {
    const form = useForm<{tool: string; rating: number; comment: string; website: string}>({
        tool: toolId,
        rating: 0,
        comment: '',
        website: '',
    });
    const [open, setOpen] = useState(false);
    const [expanded, setExpanded] = useState(false);
    const [pillDismissed, setPillDismissed] = useState(false);
    const [hidden, setHidden] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    useEffect(() => {
        if (!open) {
            return;
        }

        const closeOnEscape = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setOpen(false);
            }
        };
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        document.addEventListener('keydown', closeOnEscape);

        return () => {
            document.removeEventListener('keydown', closeOnEscape);
            document.body.style.overflow = previousOverflow;
        };
    }, [open]);

    const submit = () => {
        if (!form.data.rating) {
            return;
        }

        form.post('/tool-feedback', {
            preserveScroll: true,
            onSuccess: () => {
                track('tool_feedback_submitted', {tool: toolId, rating: String(form.data.rating), has_comment: form.data.comment.trim() === '' ? 'no' : 'yes'});
                setSubmitted(true);
                setOpen(false);
                setExpanded(false);
            },
        });
    };

    const hide = () => {
        setHidden(true);
        setOpen(false);
        setExpanded(false);
    };

    if (hidden) {
        return null;
    }

    if (submitted) {
        return <div className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full border bg-white px-4 py-3 text-sm font-semibold text-emerald-700 shadow-lg">
            <CheckCircle2 aria-hidden="true" size={17}/>Thanks for the feedback.
        </div>;
    }

    const modal = open && typeof document !== 'undefined' ? createPortal(
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm" onClick={() => setOpen(false)}>
            <div role="dialog" aria-modal="true" aria-labelledby="tool-feedback-title" className="relative grid w-full max-w-3xl overflow-hidden rounded-2xl border bg-white shadow-2xl md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]" onClick={event => event.stopPropagation()}>
                <div className="relative hidden flex-col justify-between overflow-hidden bg-brand-soft p-6 md:flex">
                    <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-50 [background-image:radial-gradient(circle,var(--brand-secondary-light)_1px,transparent_1px)] [background-size:18px_18px]"/>
                    <div className="relative flex items-center justify-between gap-2">
                        <span className="rounded-full bg-white px-3 py-1.5 text-[11px] font-semibold text-slate-500 shadow-sm">Help us improve</span>
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-secondary px-3 py-1.5 text-[11px] font-semibold text-white"><Star aria-hidden="true" size={12} className="fill-current"/>Feedback</span>
                    </div>
                    <div className="relative mx-auto w-full max-w-[224px] rounded-xl border bg-white p-4 shadow-sm">
                        <div className="flex items-center gap-2">
                            <span className="size-6 rounded-md bg-brand-secondary"/>
                            <span className="h-2 w-20 rounded-full bg-slate-200"/>
                        </div>
                        <div className="mt-4 flex gap-1">
                            {ratings.map(value => <Star key={value} aria-hidden="true" size={22} className="fill-brand-accent text-brand-accent"/>)}
                        </div>
                        <div className="mt-4 space-y-2 rounded-lg bg-(--background) p-3">
                            <span className="block h-2 w-4/5 rounded-full bg-slate-200"/>
                            <span className="block h-2 w-3/5 rounded-full bg-slate-200"/>
                        </div>
                        <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-brand-primary px-3 py-1.5 text-[11px] font-semibold text-white"><Message01 aria-hidden="true" size={14}/>Tell us what matters</div>
                    </div>
                    <p className="relative text-xs leading-5 text-slate-600">Every note helps us make Benchly Labs faster, clearer and easier to use.</p>
                </div>

                <div className="relative p-5 sm:p-7">
                    <button type="button" onClick={() => setOpen(false)} aria-label="Close feedback" className="absolute right-4 top-4 grid size-8 place-items-center rounded-full text-slate-500 transition-colors hover:bg-slate-100 hover:text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary">
                        <X aria-hidden="true" size={17}/>
                    </button>

                    <p className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-brand-ink"><Star aria-hidden="true" size={11} className="fill-current"/>Benchly Labs feedback</p>
                    <h2 id="tool-feedback-title" className="mt-3 pr-8 text-xl font-bold tracking-tight text-brand-heading">Help us shape Benchly Labs</h2>
                    <p className="mt-1.5 text-sm leading-6 text-slate-500">Tell us what you use the tools for, what matters most to you and what is still missing.</p>

                    <fieldset disabled={form.processing} className="mt-5">
                        <legend className="text-sm font-semibold text-brand-heading">How do you like the tool so far?</legend>
                        <div className="mt-2 flex items-center gap-1">
                            {ratings.map(value => {
                                const active = form.data.rating >= value;

                                return <button
                                    key={value}
                                    type="button"
                                    aria-label={`Rate ${value} out of 5`}
                                    aria-pressed={form.data.rating === value}
                                    onClick={() => form.setData('rating', value)}
                                    className="rounded-md p-1 transition-colors hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary"
                                >
                                    <Star aria-hidden="true" size={26} className={cn('transition-colors', active ? 'fill-brand-accent text-brand-accent' : 'text-slate-300')}/>
                                </button>;
                            })}
                            <span className="ml-2 text-sm font-medium text-slate-500" aria-live="polite">{form.data.rating} / 5 stars</span>
                        </div>

                        <label htmlFor="tool-feedback-comment" className="mt-4 block text-sm font-semibold text-brand-heading">Your feedback</label>
                        <Textarea
                            id="tool-feedback-comment"
                            value={form.data.comment}
                            onChange={event => form.setData('comment', event.target.value)}
                            maxLength={1000}
                            rows={5}
                            placeholder="What do you use it for? What matters most to you? What is missing?"
                            className="mt-2"
                        />
                    </fieldset>

                    <div className="hidden" aria-hidden="true">
                        <label htmlFor="tool-feedback-website">Website</label>
                        <input id="tool-feedback-website" name="website" type="text" tabIndex={-1} autoComplete="off" value={form.data.website} onChange={event => form.setData('website', event.target.value)}/>
                    </div>

                    {form.errors.rating && <p role="alert" className="mt-2 text-sm font-medium text-red-700">{form.errors.rating}</p>}
                    {form.errors.tool && <p role="alert" className="mt-2 text-sm font-medium text-red-700">{form.errors.tool}</p>}

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                        <button type="button" onClick={hide} className="text-xs font-medium text-slate-500 underline-offset-2 transition-colors hover:text-brand-ink hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary">Hide this button</button>
                        <Button type="button" onClick={submit} disabled={!form.data.rating || form.processing} className="shrink-0">
                            <Send aria-hidden="true" size={15}/>{form.processing ? 'Sending…' : 'Send feedback'}
                        </Button>
                    </div>
                    <p className="mt-3 text-[11px] leading-4 text-slate-500">Comments are stored to improve the tools. <Link href="/pages/privacy-policy" className="font-semibold text-brand-ink underline underline-offset-2">Privacy policy</Link>.</p>
                </div>
            </div>
        </div>,
        document.body,
    ) : null;

    return <>
        <div
            className="fixed bottom-5 right-5 z-40 flex items-center"
            onMouseEnter={() => setExpanded(true)}
            onMouseLeave={() => {
                if (!open) {
                    setExpanded(false);
                    setPillDismissed(false);
                }
            }}
            onBlur={event => {
                if (!open && !event.currentTarget.contains(event.relatedTarget as Node | null)) {
                    setExpanded(false);
                    setPillDismissed(false);
                }
            }}
        >
            <div className="relative flex items-center">
                <button
                    type="button"
                    aria-label="Give feedback"
                    onClick={() => setOpen(true)}
                    onFocus={() => setExpanded(true)}
                    className={cn(
                        'inline-flex h-12 items-center rounded-full bg-brand-secondary text-sm font-semibold text-white shadow-lg transition-colors hover:bg-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary',
                        expanded && !pillDismissed ? 'gap-2 pl-5 pr-3' : 'w-12 justify-center',
                    )}
                >
                    {expanded && !pillDismissed && 'Give feedback'}
                    <span className="grid size-8 place-items-center rounded-full bg-white/20"><Message01 aria-hidden="true" size={18}/></span>
                </button>
                {expanded && !pillDismissed && <button type="button" aria-label="Collapse feedback button" onClick={() => { setPillDismissed(true); setExpanded(false); }} className="absolute -right-2 -top-2 grid size-6 place-items-center rounded-full border bg-white text-slate-500 shadow-sm transition-colors hover:text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary">
                    <X aria-hidden="true" size={13}/>
                </button>}
            </div>
        </div>
        {modal}
    </>;
}
