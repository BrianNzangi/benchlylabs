<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\LoginRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class AuthenticatedSessionController extends Controller
{
    public function create(Request $request): RedirectResponse|Response
    {
        if ($request->user()?->is_admin) {
            return redirect()->route('admin.overview');
        }

        return Inertia::render('admin/login');
    }

    public function store(LoginRequest $request): RedirectResponse
    {
        $credentials = [
            'email' => $request->string('email')->lower()->toString(),
            'password' => $request->string('password')->toString(),
            'is_admin' => true,
        ];

        if (! Auth::guard('web')->attempt($credentials)) {
            Log::channel('security')->warning('Administrator login failed.', [
                'email' => $credentials['email'],
                'ip' => $request->ip(),
                'user_agent' => Str::limit(preg_replace('/[\x00-\x1F\x7F]+/', ' ', (string) $request->userAgent()) ?? '', 255),
            ]);

            throw ValidationException::withMessages([
                'email' => 'The provided credentials are invalid.',
            ]);
        }

        $request->session()->regenerate();

        Log::channel('security')->info('Administrator logged in.', [
            'user_id' => $request->user()?->getAuthIdentifier(),
            'ip' => $request->ip(),
        ]);

        return redirect()->route('admin.overview');
    }

    public function destroy(Request $request): RedirectResponse
    {
        Auth::guard('web')->logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()->route('admin.login');
    }
}
