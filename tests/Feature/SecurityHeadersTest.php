<?php

use App\Http\Middleware\SecurityHeaders;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Http\Request;

uses(LazilyRefreshDatabase::class);

it('adds baseline security headers to public responses', function () {
    $response = $this->get('/');

    $response->assertOk()
        ->assertHeader('X-Content-Type-Options', 'nosniff')
        ->assertHeader('X-Frame-Options', 'DENY')
        ->assertHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
        ->assertHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()')
        ->assertHeader('Cross-Origin-Opener-Policy', 'same-origin');

    expect($response->headers->get('Content-Security-Policy-Report-Only'))
        ->toBeString()
        ->toContain("default-src 'self'")
        ->toContain("frame-ancestors 'none'")
        ->toContain('https://www.googletagmanager.com');
});

it('adds baseline security headers to administrator responses', function () {
    $this->get('/admin/login')
        ->assertOk()
        ->assertHeader('X-Content-Type-Options', 'nosniff')
        ->assertHeader('X-Frame-Options', 'DENY')
        ->assertHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
});

it('does not send HSTS outside production HTTPS requests', function () {
    $this->get('/')->assertHeaderMissing('Strict-Transport-Security');
});

it('sends HSTS on secure production requests', function () {
    $this->app->detectEnvironment(fn (): string => 'production');

    $middleware = new SecurityHeaders;
    $secure = Request::create('https://benchlylabs.test/', 'GET');
    $insecure = Request::create('http://benchlylabs.test/', 'GET');

    $secureResponse = $middleware->handle($secure, fn () => response('ok'));
    $insecureResponse = $middleware->handle($insecure, fn () => response('ok'));

    expect($secureResponse->headers->get('Strict-Transport-Security'))
        ->toBe('max-age=31536000; includeSubDomains')
        ->and($insecureResponse->headers->get('Strict-Transport-Security'))
        ->toBeNull();
});
