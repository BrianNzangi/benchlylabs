import {Link, useForm} from '@inertiajs/react';
import {Send, Star} from '@/components/icons';
import {useState, type FormEvent} from 'react';
import {Button} from '@/components/ui/button';
import {Textarea} from '@/components/ui/textarea';
import {track} from '@/lib/analytics';
import {cn} from '@/lib/utils';

const ratings = [1, 2, 3, 4, 5] as const;

export function ToolFeedbackCard({toolId}: {toolId: string}) {
    const form = useForm<{tool: string; rating: number; comment: string; website: string}>({
        tool: toolId,
        rating: 0,
        comment: '',
        website: '',
    });
    const [submitted, setSubmitted] = useState(false);

    const submit = (event: FormEvent) => {
        event.preventDefault();

        if (!form.data.rating) {
            return;
        }

        form.post('/tool-feedback', {
            preserveScroll: true,
            onSuccess: () => {
                track('tool_feedback_submitted', {tool: toolId, rating: String(form.data.rating), has_comment: form.data.comment.trim() === '' ? 'no' : 'yes'});
                setSubmitted(true);
            },
        });
    };

    if (submitted) {
        return <section data-tool-feedback className="rounded-xl border bg-white p-4 sm:p-5">
            <p role="status" className="flex items-center gap-2 font-semibold text-emerald-700">
                <Star aria-hidden="true" size={17} className="fill-current"/>Thanks for the feedback.
            </p>
            <p className="mt-1 text-sm text-slate-600">It helps us decide what to improve next.</p>
        </section>;
    }

    return <section data-tool-feedback aria-labelledby="tool-feedback-heading" className="rounded-xl border bg-white p-4 sm:p-5">
        <h2 id="tool-feedback-heading" className="font-semibold text-brand-heading">How was your experience?</h2>
        <p className="mt-1 text-sm text-slate-600">Your feedback helps us improve. Rate us and optionally leave a comment.</p>

        <form onSubmit={submit} className="mt-4">
            <fieldset disabled={form.processing}>
                <legend className="sr-only">Rating</legend>
                <div className="flex items-center gap-1">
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

                <div className="mt-3">
                    <label htmlFor="tool-feedback-comment" className="sr-only">Comment</label>
                    <Textarea
                        id="tool-feedback-comment"
                        value={form.data.comment}
                        onChange={event => form.setData('comment', event.target.value)}
                        maxLength={1000}
                        rows={3}
                        placeholder="Share your thoughts (optional)"
                    />
                </div>
            </fieldset>

            <div className="hidden" aria-hidden="true">
                <label htmlFor="tool-feedback-website">Website</label>
                <input id="tool-feedback-website" name="website" type="text" tabIndex={-1} autoComplete="off" value={form.data.website} onChange={event => form.setData('website', event.target.value)}/>
            </div>

            {form.errors.rating && <p role="alert" className="mt-2 text-sm font-medium text-red-700">{form.errors.rating}</p>}
            {form.errors.tool && <p role="alert" className="mt-2 text-sm font-medium text-red-700">{form.errors.tool}</p>}

            <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs leading-5 text-slate-500">Comments are stored to improve the tools. <Link href="/pages/privacy-policy" className="font-semibold text-brand-ink underline underline-offset-2">Privacy policy</Link>.</p>
                <Button type="submit" disabled={!form.data.rating || form.processing} className="shrink-0">
                    <Send aria-hidden="true" size={15}/>{form.processing ? 'Sending…' : 'Submit feedback'}
                </Button>
            </div>
        </form>
    </section>;
}
