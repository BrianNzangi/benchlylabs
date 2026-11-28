<?php

namespace App\Http\Middleware;

use App\Models\ContactMessage;
use App\Services\Advertising\AdSettingsService;
use App\Support\Navigation\MainNavigation;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'appName' => config('app.name'),
            'appUrl' => rtrim((string) config('app.url'), '/'),
            'status' => fn (): ?string => $request->session()->get('status'),
            'nav' => fn (): array => app(MainNavigation::class)->toArray(),
            'adConsentRequired' => function (): bool {
                $settings = app(AdSettingsService::class)->resolved();

                return $settings['enabled'] && $settings['consent_required'];
            },
            'unreadMessages' => fn (): int => $request->user()?->is_admin
                ? ContactMessage::query()->where('status', ContactMessage::STATUS_NEW)->count()
                : 0,
            'flash' => fn (): array => collect($request->session()->all())
                ->filter(fn (mixed $value, string $key): bool => str_ends_with($key, 'Inspection') || str_ends_with($key, 'Result'))
                ->all(),
        ];
    }
}
