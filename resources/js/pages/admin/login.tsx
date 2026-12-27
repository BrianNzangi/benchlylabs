import {Form, Head, Link} from '@inertiajs/react';
import {Eye, EyeOff} from '@/components/icons';
import {useState} from 'react';
import {AdminButton} from '@/components/admin/admin-ui';
import {ThemeToggle} from '@/components/theme-toggle';
import {Field} from '@/components/ui/field';
import {Input} from '@/components/ui/input';

export default function AdminLogin() {
    const [isPasswordVisible, setIsPasswordVisible] = useState(false);

    return <div className="admin-shell grid min-h-screen place-items-center bg-[var(--admin-bg)] px-4 py-10 text-[var(--admin-text)]">
        <Head title="Admin login · Benchly Labs">
            <meta name="robots" content="noindex, nofollow, noarchive"/>
        </Head>
        <div className="fixed right-4 top-4"><ThemeToggle className="text-[var(--admin-text-muted)] hover:bg-[var(--admin-panel-hover)] hover:text-[var(--admin-text)]"/></div>
        <main className="w-full max-w-sm">
            <div className="admin-panel p-6 sm:p-7">
                <img src="/brand/benchly-labs-logo.png" alt="Benchly Labs" className="h-7 w-auto dark:hidden"/>
                <img src="/brand/benchly-labs-logo-light.png" alt="Benchly Labs" className="hidden h-7 w-auto dark:block"/>
                <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--admin-accent)]">Benchly Labs administration</p>
                <h1 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-[var(--admin-text)]">Sign in</h1>
                <p className="mt-1.5 text-[13px] leading-5 text-[var(--admin-text-muted)]">Use an administrator account to access the operational workspace.</p>
                <Form action="/admin/login" method="post" className="mt-6">
                    {({errors, processing}) => <div className="grid gap-4">
                        <Field label="Email address" htmlFor="admin-email" error={errors.email}>
                            <Input id="admin-email" name="email" type="email" autoComplete="email" required autoFocus placeholder="admin@example.com" aria-invalid={errors.email ? true : undefined}/>
                        </Field>
                        <Field label="Password" htmlFor="admin-password" error={errors.password}>
                            <div className="relative">
                                <Input id="admin-password" name="password" type={isPasswordVisible ? 'text' : 'password'} autoComplete="current-password" required className="pr-12" aria-invalid={errors.password ? true : undefined}/>
                                <button type="button" onClick={() => setIsPasswordVisible(isVisible => !isVisible)} aria-label={isPasswordVisible ? 'Hide password' : 'Show password'} aria-pressed={isPasswordVisible} className="absolute inset-y-0 right-0 grid w-12 place-items-center rounded-r-lg text-[var(--admin-text-muted)] transition hover:text-[var(--admin-text)] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--admin-focus)]">
                                    {isPasswordVisible ? <EyeOff aria-hidden="true" size={18}/> : <Eye aria-hidden="true" size={18}/>}
                                </button>
                            </div>
                        </Field>
                        <AdminButton type="submit" disabled={processing} className="mt-1 w-full">{processing ? 'Signing in…' : 'Sign in'}</AdminButton>
                    </div>}
                </Form>
            </div>
            <p className="mt-5 text-center text-xs text-[var(--admin-text-muted)]"><Link href="/" className="font-medium text-[var(--admin-accent)] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--admin-focus)]">Return to Benchly Labs</Link></p>
        </main>
    </div>;
}
