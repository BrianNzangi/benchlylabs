import {HeartHandshake} from '@/components/icons';
import {useEffect, useState} from 'react';

type Target = {
    label: string;
    href: (url: string) => string;
    path: string;
};

const targets: Target[] = [
    {
        label: 'Facebook',
        href: url => `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
        path: 'M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.5 1.49-3.89 3.77-3.89 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.44 2.89h-2.34v6.99A10 10 0 0 0 22 12z',
    },
    {
        label: 'X',
        href: url => `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent('Free PDF tools from Benchly Labs')}`,
        path: 'M18.9 2H22l-6.77 7.74L23.2 22h-6.23l-4.88-6.38L6.5 22H3.38l7.24-8.28L1.2 2h6.39l4.41 5.83L18.9 2zm-1.09 18h1.73L6.28 3.9H4.42L17.81 20z',
    },
    {
        label: 'LinkedIn',
        href: url => `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
        path: 'M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9h4v12H3V9zm7 0h3.83v1.64h.05c.53-1 1.84-2.06 3.79-2.06 4.05 0 4.8 2.67 4.8 6.14V21h-4v-5.5c0-1.31-.02-3-1.83-3-1.83 0-2.11 1.43-2.11 2.9V21h-4V9z',
    },
];

export function ToolShareCard() {
    const [url, setUrl] = useState('');

    useEffect(() => {
        setUrl(window.location.href);
    }, []);

    return <section data-tool-share aria-labelledby="tool-share-heading" className="rounded-xl border bg-white p-4 sm:p-5">
        <h2 id="tool-share-heading" className="flex items-center gap-2 font-semibold text-brand-heading">
            <HeartHandshake aria-hidden="true" size={18} className="text-brand-secondary"/>Want to support us?
        </h2>
        <p className="mt-1 text-sm leading-6 text-slate-600">Let friends in on the secret and share your new favorite tool.</p>

        <ul className="mt-3 grid gap-2">
            {targets.map(target => <li key={target.label}>
                <a
                    href={target.href(url || '/')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-10 items-center justify-center gap-2 rounded-lg border bg-white px-4 text-sm font-semibold text-slate-700 transition-colors hover:border-brand-secondary hover:text-brand-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary"
                >
                    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4 fill-current"><path d={target.path}/></svg>
                    {target.label}
                </a>
            </li>)}
        </ul>
    </section>;
}
