<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class SecurityHeaders
{
    /**
     * Add baseline security headers to every web response.
     */
    public function handle(Request $request, Closure $next): Response
    {
        $response = $next($request);

        foreach ((array) config('security.headers', []) as $name => $value) {
            if (! $response->headers->has($name)) {
                $response->headers->set($name, (string) $value);
            }
        }

        if ($this->shouldSendHsts($request)) {
            $response->headers->set('Strict-Transport-Security', $this->hstsValue());
        }

        $policy = config('security.csp.policy');

        if (is_string($policy) && trim($policy) !== '') {
            $header = config('security.csp.report_only')
                ? 'Content-Security-Policy-Report-Only'
                : 'Content-Security-Policy';

            if (! $response->headers->has($header)) {
                $response->headers->set($header, $policy);
            }
        }

        return $response;
    }

    private function shouldSendHsts(Request $request): bool
    {
        return (bool) config('security.hsts.enabled')
            && $request->isSecure()
            && app()->environment('production');
    }

    private function hstsValue(): string
    {
        $value = 'max-age='.(int) config('security.hsts.max_age', 31536000);

        if (config('security.hsts.include_subdomains')) {
            $value .= '; includeSubDomains';
        }

        if (config('security.hsts.preload')) {
            $value .= '; preload';
        }

        return $value;
    }
}
