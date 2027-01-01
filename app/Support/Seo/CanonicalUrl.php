<?php

namespace App\Support\Seo;

use Illuminate\Support\Str;

final class CanonicalUrl
{
    public static function base(): string
    {
        $configured = trim((string) config('seo.canonical_url', ''));

        return rtrim($configured !== '' ? $configured : (string) config('app.url'), '/');
    }

    public static function host(): string
    {
        return Str::lower((string) parse_url(self::base(), PHP_URL_HOST));
    }

    public static function to(string $path = '/'): string
    {
        $base = self::base();
        $path = '/'.ltrim($path, '/');

        return $path === '/' ? $base : $base.$path;
    }
}
