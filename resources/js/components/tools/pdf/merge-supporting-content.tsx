import {Link} from '@inertiajs/react';
import {Check, ChevronDown} from 'lucide-react';
import {formatFileSize} from '@/lib/format-file-size';
import type {MergeLimits} from '@/types';

type Props = {
    limits: MergeLimits;
};

const faqs = [
    {
        question: 'Can I choose the order of the PDFs?',
        answer: 'Yes. The order of the file cards becomes the order of the merged document. Drag the cards or use Sort, then open Pages to review the complete sequence. The page order inside each individual PDF stays the same.',
    },
    {
        question: 'Does merging reduce PDF quality?',
        answer: 'No rasterization is used. Pages are copied into a new PDF in their original form, so text, images and page geometry remain part of the PDF instead of being converted to screenshots.',
    },
    {
        question: 'Can I merge password-protected PDFs?',
        answer: 'Encrypted PDFs are rejected. Unlock the PDF first with the Unlock PDF tool, then add the unlocked copy to the merge.',
    },
    {
        question: 'What happens with different page sizes?',
        answer: 'Each page keeps its own size and orientation. A merged file can contain A4, Letter, portrait and landscape pages together; the pages are not resized to match one another.',
    },
    {
        question: 'When are my files deleted?',
        answer: 'Uploaded copies and the merged PDF are removed from private temporary storage after the configured expiry. The private download link expires at the same time.',
    },
    {
        question: 'Do I need an account to merge PDFs?',
        answer: 'No account, email address or sign-up is required. Add your files, merge them and download the result.',
    },
];

export function MergeSupportingContent({limits}: Props) {
    return <div className="mx-auto max-w-3xl space-y-5">
        <section className="rounded-lg bg-white p-5">
            <h2 className="text-lg font-semibold">How to merge PDFs</h2>
            <ol className="mt-2 list-decimal space-y-2 pl-5 text-md leading-6 text-slate-600">
                <li>Add two or more PDFs by dragging them into the workspace or choosing them from your device.</li>
                <li>Drag the file cards, or use Sort, to put the documents in the order you want.</li>
                <li>Switch to Pages to check the complete page order across every file.</li>
                <li>Select <strong>Merge PDFs</strong>. Each PDF is checked before processing begins.</li>
                <li>Download <strong>merged.pdf</strong> from the private expiring link.</li>
            </ol>
            <p className="mt-3 text-md leading-6 text-slate-500">Need to change the pages inside one PDF first? Use <Link href="/pdf/rotate" className="font-semibold text-[var(--link)] underline underline-offset-2">Rotate PDF</Link>, <Link href="/pdf/extract-pages" className="font-semibold text-[var(--link)] underline underline-offset-2">Extract PDF Pages</Link> or <Link href="/pdf/delete-pages" className="font-semibold text-[var(--link)] underline underline-offset-2">Delete PDF Pages</Link> before merging.</p>
        </section>

        <section className="rounded-lg bg-white p-5">
            <h2 className="text-lg font-semibold">What the merge does</h2>
            <ul className="mt-2 space-y-2 text-md leading-6 text-slate-600">
                <li>Copies every page into a new PDF in the order of your file cards.</li>
                <li>Keeps each page&apos;s original size, orientation and PDF content.</li>
                <li>Leaves the original files on your device untouched.</li>
                <li>Creates a new <strong>merged.pdf</strong>; it never overwrites an input file.</li>
            </ul>
        </section>

        <section className="rounded-lg bg-white p-5">
            <h2 className="text-lg font-semibold">Before you merge</h2>
            <dl className="mt-2 grid grid-cols-2 gap-3 text-md">
                <div><dt className="text-slate-500">Format</dt><dd className="font-semibold">PDF only</dd></div>
                <div><dt className="text-slate-500">Files</dt><dd className="font-semibold">2–{limits.maxFiles}</dd></div>
                <div><dt className="text-slate-500">Per file</dt><dd className="font-semibold">Up to {formatFileSize(limits.maxFileSizeBytes)}</dd></div>
                <div><dt className="text-slate-500">Combined</dt><dd className="font-semibold">Up to {formatFileSize(limits.maxOperationSizeBytes)}</dd></div>
            </dl>
            <p className="mt-3 text-md leading-6 text-slate-500">Password-protected PDFs must be <Link href="/pdf/unlock" className="font-semibold text-[var(--link)] underline underline-offset-2">unlocked first</Link>. Invalid, corrupt or encrypted files are rejected before merging.</p>
        </section>

        <section className="rounded-lg bg-slate-50 p-5">
            <h2 className="font-semibold">Common uses</h2>
            <div className="mt-3 flex flex-wrap gap-2">
                {['Monthly reports', 'Signed contracts', 'Scanned paperwork', 'Application packs', 'Portfolios', 'Meeting notes'].map(use => <span key={use} className="rounded-full border bg-white px-3 py-1.5 text-sm font-medium text-slate-600">{use}</span>)}
            </div>
        </section>

        <section>
            <h2 className="text-xl font-bold">Frequently asked questions</h2>
            <div className="mt-4 space-y-2">
                {faqs.map(faq => <details key={faq.question} className="group rounded-lg border bg-white p-4">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-lg font-semibold text-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary">
                        {faq.question}
                        <ChevronDown aria-hidden="true" size={17} className="shrink-0 text-slate-400 transition-transform group-open:rotate-180"/>
                    </summary>
                    <p className="mt-2 text-md leading-6 text-slate-600">{faq.answer}</p>
                </details>)}
            </div>
        </section>
    </div>;
}
