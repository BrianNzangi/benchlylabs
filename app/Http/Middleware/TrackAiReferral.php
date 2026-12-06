<?php

namespace App\Http\Middleware;

use App\Models\AiReferral;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\Response;

class TrackAiReferral
{
    public function handle(Request $request, Closure $next): Response
    {
        $response = $next($request);

        if (! $this->shouldTrack($request, $response)) {
            return $response;
        }

        $source = $this->source($request);

        if ($source !== null) {
            AiReferral::record($source, Str::limit($request->path(), 255));
        }

        return $response;
    }

    private function shouldTrack(Request $request, Response $response): bool
    {
        if (! $request->isMethod('GET') || ! $response->isSuccessful()) {
            return false;
        }

        if (! str_contains((string) $response->headers->get('Content-Type'), 'text/html')) {
            return false;
        }

        if ($request->is('admin', 'admin/*', 'storage/*', 'build/*', 'ads/*')) {
            return false;
        }

        return $request->headers->get('Purpose') !== 'prefetch';
    }

    private function source(Request $request): ?string
    {
        $referrer = parse_url((string) $request->headers->get('referer'), PHP_URL_HOST);
        $campaign = $request->query('utm_source');

        return collect(config('analytics.ai_sources'))
            ->first(fn (string $label, string $host): bool => $this->matches($host, $referrer) || $this->matches($host, $campaign));
    }

    private function matches(string $host, ?string $value): bool
    {
        if (! is_string($value) || $value === '') {
            return false;
        }

        $value = Str::lower(ltrim($value, '.'));

        return $value === $host || str_ends_with($value, '.'.$host);
    }
}
