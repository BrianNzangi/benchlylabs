<?php

it('loads the google tag once in the head of public and admin pages', function () {
    $pages = [
        $this->get('/')->assertOk()->getContent(),
        $this->get('/admin/login')->assertOk()->getContent(),
    ];

    foreach ($pages as $html) {
        expect(substr_count($html, 'GTM-WQT3JTJ9'))->toBe(1)
            ->and($html)->toContain('<script async src="https://www.googletagmanager.com/gtm.js?id=GTM-WQT3JTJ9"></script>')
            ->and($html)->toContain('window.dataLayer = window.dataLayer || [];')
            ->and($html)->toContain("gtag('js', new Date());")
            ->and(strpos($html, 'GTM-WQT3JTJ9'))->toBeGreaterThan(strpos($html, '<head>'));
    }
});
