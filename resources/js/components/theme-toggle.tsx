import {Moon, Sun} from '@/components/icons';
import {cn} from '@/lib/utils';
import {useState} from 'react';

const storageKey = 'benchly-theme';

export function ThemeToggle({className}: {className?: string} = {}) {
    const [dark, setDark] = useState(() => typeof document !== 'undefined' && document.documentElement.dataset.theme === 'dark');

    const toggle = () => {
        const next = document.documentElement.dataset.theme !== 'dark';
        setDark(next);
        document.documentElement.dataset.theme = next ? 'dark' : 'light';

        try {
            window.localStorage.setItem(storageKey, next ? 'dark' : 'light');
        } catch {
            // Storage may be unavailable in private browsing; the toggle still works for this page.
        }
    };

    return <button
        type="button"
        onClick={toggle}
        aria-pressed={dark}
        aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
        title={dark ? 'Switch to light theme' : 'Switch to dark theme'}
        className={cn('grid size-10 place-items-center rounded-md text-slate-600 transition-colors hover:text-brand-secondary', className)}
    >
        {dark ? <Sun aria-hidden="true" size={19}/> : <Moon aria-hidden="true" size={19}/>}
    </button>;
}
