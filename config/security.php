<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Baseline security headers
    |--------------------------------------------------------------------------
    |
    | These headers are applied to every web response by SecurityHeaders.
    | Responses that already set a header keep their own value.
    |
    */

    'headers' => [
        'X-Content-Type-Options' => 'nosniff',
        'X-Frame-Options' => 'DENY',
        'Referrer-Policy' => 'strict-origin-when-cross-origin',
        'Permissions-Policy' => 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()',
        'Cross-Origin-Opener-Policy' => 'same-origin',
    ],

    /*
    |--------------------------------------------------------------------------
    | HTTP Strict Transport Security
    |--------------------------------------------------------------------------
    |
    | HSTS is only sent over HTTPS in the production environment. Enable
    | preload only after every subdomain is permanently HTTPS.
    |
    */

    'hsts' => [
        'enabled' => (bool) env('SECURITY_HSTS_ENABLED', true),
        'max_age' => (int) env('SECURITY_HSTS_MAX_AGE', 31536000),
        'include_subdomains' => (bool) env('SECURITY_HSTS_INCLUDE_SUBDOMAINS', true),
        'preload' => (bool) env('SECURITY_HSTS_PRELOAD', false),
    ],

    /*
    |--------------------------------------------------------------------------
    | Content Security Policy
    |--------------------------------------------------------------------------
    |
    | Start in report-only mode so you can review browser console violations
    | before enforcing the policy. Inline styles are currently required by
    | React style props and the theme bootstrap script.
    |
    */

    'csp' => [
        'report_only' => (bool) env('SECURITY_CSP_REPORT_ONLY', true),
        'policy' => env('SECURITY_CSP_POLICY', implode('; ', [
            "default-src 'self'",
            "base-uri 'self'",
            "form-action 'self'",
            "frame-ancestors 'none'",
            "object-src 'none'",
            "script-src 'self' 'unsafe-inline' https://pagead2.googlesyndication.com https://*.googlesyndication.com https://*.google.com https://www.googletagmanager.com https://*.googletagmanager.com https://www.google-analytics.com https://*.google-analytics.com",
            "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
            "font-src 'self' https://fonts.gstatic.com data:",
            "img-src 'self' data: blob: https:",
            "media-src 'self' blob:",
            "worker-src 'self' blob:",
            "connect-src 'self' https://pagead2.googlesyndication.com https://*.googlesyndication.com https://*.google.com https://www.googletagmanager.com https://*.googletagmanager.com https://www.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com",
            'frame-src https://googleads.g.doubleclick.net https://*.googlesyndication.com https://*.google.com https://www.googletagmanager.com https://*.googletagmanager.com',
        ]).';'),
    ],

];
