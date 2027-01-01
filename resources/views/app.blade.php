<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
    <script async src="https://www.googletagmanager.com/gtm.js?id=GTM-WQT3JTJ9"></script>
    <script>
        window.dataLayer = window.dataLayer || [];
        function gtag(){dataLayer.push(arguments);}
        gtag('js', new Date());
    </script>
    <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
    <link rel="icon" href="/brand/benchly-labs-favicon.ico" sizes="any">
    @php
        $seo = isset($page['props']['seo']) ? $page['props']['seo'] : [];
        $openGraph = $seo['openGraph'] ?? [];
        $seoTitle = $seo['title'] ?? config('app.name');
        $seoDescription = $seo['description'] ?? 'Free PDF and document tools for everyday work. Edit, convert, compress and merge PDFs, or create invoices, receipts and quotations online.';
        $seoUrl = $openGraph['url'] ?? url()->current();
        $seoImage = $openGraph['image'] ?? \App\Support\Seo\CanonicalUrl::to('/brand/benchly-labs-og.png');
        $seoImageAlt = $openGraph['imageAlt'] ?? 'Benchly Labs - Free PDF and document tools for everyday work';
    @endphp
    <title>{{ $seoTitle }}</title>
    <meta name="description" content="{{ $seoDescription }}">
    @isset($seo['robots'])
        <meta name="robots" content="{{ $seo['robots'] }}">
    @endisset
    @isset($seo['canonical'])
        <link rel="canonical" href="{{ $seo['canonical'] }}">
    @endisset
    <meta property="og:type" content="{{ $openGraph['type'] ?? 'website' }}">
    <meta property="og:site_name" content="{{ $openGraph['siteName'] ?? config('app.name') }}">
    <meta property="og:title" content="{{ $openGraph['title'] ?? $seoTitle }}">
    <meta property="og:description" content="{{ $openGraph['description'] ?? $seoDescription }}">
    <meta property="og:url" content="{{ $seoUrl }}">
    <meta property="og:image" content="{{ $seoImage }}">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta property="og:image:alt" content="{{ $seoImageAlt }}">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="{{ $openGraph['title'] ?? $seoTitle }}">
    <meta name="twitter:description" content="{{ $openGraph['description'] ?? $seoDescription }}">
    <meta name="twitter:image" content="{{ $seoImage }}">
    {{-- AdSense is loaded by the consent-aware AdSlot component only when advertising is enabled. --}}
    <script>
        try {
            if (localStorage.getItem('benchly-theme') === 'dark') {
                document.documentElement.dataset.theme = 'dark';
            }
        } catch (error) {}
    </script>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Hanken+Grotesk:ital,wght@0,100..900;1,100..900&display=swap" rel="stylesheet">
    @viteReactRefresh
    @vite(['resources/css/app.css', 'resources/js/app.tsx'])
    @inertiaHead
</head>
<body class="antialiased">@inertia
@php
    $pageComponent = $page['component'] ?? '';
    $showStaticSiteFooter = ! str_starts_with($pageComponent, 'tools/pdf/')
        && ! str_starts_with($pageComponent, 'tools/documents/')
        && ! str_starts_with($pageComponent, 'tools/workspace/')
        && ! str_starts_with($pageComponent, 'admin/');
@endphp
@if ($showStaticSiteFooter)
<footer data-static-site-footer class="bg-brand-primary text-(--footer-muted)">
    <div class="mx-auto w-full max-w-7xl px-4 pb-12 pt-6 sm:px-6 sm:pb-14 lg:px-8">
        <div class="flex flex-col gap-5 text-sm sm:flex-row sm:items-center sm:justify-between">
            <div class="flex flex-wrap items-center gap-4">
                <a href="/" class="inline-flex items-center"><img src="/brand/benchly-labs-logo-light.png" alt="Benchly Labs" class="h-8 w-auto"/></a>
                <a href="https://twelve.tools" target="_blank" rel="noopener noreferrer" class="inline-flex shrink-0 items-center"><img src="https://twelve.tools/badge0-white.svg" alt="Featured on Twelve Tools" width="148" height="40"/></a>
            </div>
            <p class="sm:ml-auto sm:text-right">© {{ date('Y') }} Benchly Labs. Simple tools, thoughtfully built. <span class="whitespace-nowrap">Made with <span role="img" aria-label="love">❤️</span></span></p>
        </div>
    </div>
</footer>
@endif
</body>
</html>
