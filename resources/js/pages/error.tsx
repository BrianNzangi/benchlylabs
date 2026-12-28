import {Head, Link} from '@inertiajs/react';
import {FileQuestion, Home, ServerCrash, ShieldAlert, Wrench, type IconComponent} from '@/components/icons';
import {SiteContainer} from '@/components/layout/site-container';
import {Button} from '@/components/ui/button';
import {AppLayout} from '@/layouts/app-layout';

type ErrorCopy = {title: string; description: string; icon: IconComponent};

const errors: Record<number, ErrorCopy> = {
    403: {
        title: 'Access denied',
        description: 'You do not have permission to view this page.',
        icon: ShieldAlert,
    },
    404: {
        title: 'Page not found',
        description: 'The page you are looking for does not exist, may have been unpublished, or the address might be wrong.',
        icon: FileQuestion,
    },
    500: {
        title: 'Something went wrong',
        description: 'An unexpected error interrupted this page. Please try again in a moment.',
        icon: ServerCrash,
    },
    503: {
        title: 'Temporarily unavailable',
        description: 'The site is briefly unavailable while we perform maintenance. Please check back soon.',
        icon: Wrench,
    },
};

export default function ErrorPage({status}: {status: number}) {
    const error = errors[status] ?? errors[404];
    const Icon = error.icon;

    return <AppLayout>
        <Head title={`${status} ${error.title} | Benchly Labs`}>
            <meta name="robots" content="noindex, nofollow"/>
        </Head>
        <SiteContainer className="grid min-h-[60vh] place-items-center py-16">
            <div className="max-w-xl text-center">
                <p className="font-mono text-sm font-semibold uppercase tracking-[0.2em] text-brand-secondary">Error {status}</p>
                <div className="mx-auto mt-6 grid size-16 place-items-center rounded-2xl bg-brand-secondary/10 text-brand-secondary">
                    <Icon aria-hidden="true" size={30}/>
                </div>
                <h1 className="mt-6 text-3xl font-bold tracking-tight text-brand-heading sm:text-4xl">{error.title}</h1>
                <p className="mt-4 text-base leading-7 text-slate-600">{error.description}</p>
                <div className="mt-8 flex flex-wrap justify-center gap-3">
                    <Button asChild><Link href="/"><Home aria-hidden="true" size={17}/>Back to home</Link></Button>
                    <Button asChild variant="outline"><Link href="/workspace"><Wrench aria-hidden="true" size={17}/>Browse tools</Link></Button>
                </div>
            </div>
        </SiteContainer>
    </AppLayout>;
}
