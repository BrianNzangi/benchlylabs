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
        $seoDescription = $seo['description'] ?? 'Merge, split, compress, convert and secure PDF files privately in your browser.';
        $seoUrl = $openGraph['url'] ?? url()->current();
        $seoImage = $openGraph['image'] ?? url('/brand/benchly-labs-og.png');
        $seoImageAlt = $openGraph['imageAlt'] ?? 'Benchly Labs - PDF tools that stay in your browser';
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
    <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-7762839935165975"
            crossorigin="anonymous" data-benchly-adsense="true"></script>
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
<body class="antialiased">@inertia</body>
</html>
