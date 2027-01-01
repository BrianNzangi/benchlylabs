<?php

use App\Http\Middleware\EnsureUserIsAdmin;
use App\Http\Middleware\HandleInertiaRequests;
use App\Http\Middleware\PreventAdminResponseCaching;
use App\Http\Middleware\ProtectEntitlementAwareResponses;
use App\Http\Middleware\RedirectToCanonicalHost;
use App\Http\Middleware\SecurityHeaders;
use App\Http\Middleware\TrackAiReferral;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Exceptions\PostTooLargeException;
use Illuminate\Http\Middleware\TrustProxies;
use Illuminate\Http\Request;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $trustedHosts = array_values(array_filter(array_map('trim', explode(',', (string) env('TRUSTED_HOSTS', '')))));

        $middleware->web(append: [ProtectEntitlementAwareResponses::class, HandleInertiaRequests::class, TrackAiReferral::class, SecurityHeaders::class]);
        $middleware->insertAfter(TrustProxies::class, RedirectToCanonicalHost::class);
        $middleware->trustHosts(
            at: $trustedHosts === [] ? null : array_map(
                static fn (string $host): string => '^'.preg_quote($host, '/').'$',
                $trustedHosts,
            ),
            subdomains: $trustedHosts === [],
        );

        $trustedProxies = trim((string) env('TRUSTED_PROXIES', ''));

        if ($trustedProxies !== '') {
            $middleware->trustProxies(at: $trustedProxies);
        }

        $middleware->redirectGuestsTo(fn (Request $request): string => route('admin.login'));
        $middleware->alias([
            'admin' => EnsureUserIsAdmin::class,
            'admin.cache' => PreventAdminResponseCaching::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->render(function (PostTooLargeException $exception, Request $request) {
            if ($request->is('pdf', 'pdf/*')) {
                return response('The selected files exceed the server upload limit.', 413);
            }
        });
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
        );
    })->create();
