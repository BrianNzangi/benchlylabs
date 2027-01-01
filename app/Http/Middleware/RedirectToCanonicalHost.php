<?php

namespace App\Http\Middleware;

use App\Support\Seo\CanonicalUrl;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\Response;

class RedirectToCanonicalHost
{
    public function handle(Request $request, Closure $next): Response
    {
        if ($request->is('up')) {
            return $next($request);
        }

        $rawPath = explode('?', $request->getRequestUri(), 2)[0] ?: '/';
        $canonicalPath = $this->canonicalPath($rawPath);
        $hostChanged = Str::lower($request->getHost()) !== CanonicalUrl::host();
        $pathChanged = $canonicalPath !== $rawPath;

        if (! $hostChanged && ! $pathChanged) {
            return $next($request);
        }

        $query = $request->getQueryString();
        $location = CanonicalUrl::to($canonicalPath).($query !== null ? '?'.$query : '');
        $status = in_array($request->getMethod(), ['GET', 'HEAD'], true) ? 301 : 308;

        return redirect()->away($location, $status);
    }

    private function canonicalPath(string $path): string
    {
        if ($path === '/index.php') {
            $path = '/';
        } elseif (str_starts_with($path, '/index.php/')) {
            $path = substr($path, strlen('/index.php'));
        }

        if ($path !== '/') {
            $path = rtrim($path, '/');
        }

        return $path === '' ? '/' : $path;
    }
}
