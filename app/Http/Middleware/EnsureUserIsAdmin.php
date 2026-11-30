<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Symfony\Component\HttpFoundation\Response;

class EnsureUserIsAdmin
{
    /**
     * Handle an incoming request.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        if (! $request->user()?->is_admin) {
            Log::channel('security')->warning('Administrator access denied.', [
                'user_id' => $request->user()?->getAuthIdentifier(),
                'path' => $request->path(),
                'ip' => $request->ip(),
            ]);

            abort(403);
        }

        return $next($request);
    }
}
