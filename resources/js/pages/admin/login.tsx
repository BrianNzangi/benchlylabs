import {Form, Head, Link} from '@inertiajs/react';
import {Eye, EyeOff} from '@/components/icons';
import {useState} from 'react';
import {ThemeToggle} from '@/components/theme-toggle';
import {Button} from '@/components/ui/button';
import {Field} from '@/components/ui/field';
import {Input} from '@/components/ui/input';

export default function AdminLogin() {
    const [isPasswordVisible, setIsPasswordVisible] = useState(false);

    return <div className="grid min-h-screen place-items-center bg-slate-50 px-4 py-10">
        <Head title="Admin login · Benchly Labs">
            <meta name="robots" content="noindex, nofollow, noarchive"/>
        </Head>
        <div className="fixed right-4 top-4"><ThemeToggle/></div>
        <main className="w-full max-w-md">
            <div className="rounded-2xl border bg-white p-6 shadow-sm sm:p-8">
                <img src="/brand/benchly-labs-logo.png" alt="Benchly Labs" className="h-8 w-auto dark:hidden"/>
                <img src="/brand/benchly-labs-logo-light.png" alt="Benchly Labs" className="hidden h-8 w-auto dark:block"/>
                <p className="mt-5 text-sm font-semibold text-brand-ink">Benchly Labs administration</p>
                <h1 className="mt-2 text-3xl font-bold tracking-tight text-brand-heading">Sign in</h1>
                <p className="mt-2 text-sm leading-6 text-slate-600">Use an administrator account to access the operational workspace.</p>
                <Form action="/admin/login" method="post" className="mt-7">
                    {({errors, processing}) => <div className="grid gap-5">
                        <Field label="Email address" htmlFor="admin-email" error={errors.email}>
                            <Input id="admin-email" name="email" type="email" autoComplete="email" required autoFocus placeholder="admin@example.com" aria-invalid={errors.email ? true : undefined}/>
                        </Field>
                        <Field label="Password" htmlFor="admin-password" error={errors.password}>
                            <div className="relative">
                                <Input id="admin-password" name="password" type={isPasswordVisible ? 'text' : 'password'} autoComplete="current-password" required className="pr-12" aria-invalid={errors.password ? true : undefined}/>
                                <button type="button" onClick={() => setIsPasswordVisible(isVisible => !isVisible)} aria-label={isPasswordVisible ? 'Hide password' : 'Show password'} aria-pressed={isPasswordVisible} className="absolute inset-y-0 right-0 grid w-12 place-items-center rounded-r-lg text-slate-500 transition hover:text-slate-800 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-brand-secondary">
                                    {isPasswordVisible ? <EyeOff aria-hidden="true" size={20}/> : <Eye aria-hidden="true" size={20}/>}
                                </button>
                            </div>
                        </Field>
                        <Button type="submit" disabled={processing} className="w-full">{processing ? 'Signing in…' : 'Sign in'}</Button>
                    </div>}
                </Form>
            </div>
            <p className="mt-5 text-center text-sm text-slate-600"><Link href="/" className="font-semibold text-brand-ink underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary">Return to Benchly Labs</Link></p>
        </main>
    </div>;
}
