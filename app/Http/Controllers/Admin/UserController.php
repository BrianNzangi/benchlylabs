<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UserIndexRequest;
use App\Models\PlanGrantAudit;
use App\Models\User;
use App\Models\UserPlanGrant;
use App\Services\Entitlements\EffectivePlanResolver;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class UserController extends Controller
{
    public function index(UserIndexRequest $request, EffectivePlanResolver $plans): Response
    {
        $validated = $request->validated();
        $now = CarbonImmutable::now('UTC');
        $search = (string) ($validated['search'] ?? '');
        $verification = (string) ($validated['verification'] ?? 'all');
        $plan = (string) ($validated['plan'] ?? 'all');
        $sort = (string) ($validated['sort'] ?? 'newest');

        $users = User::query()
            ->select(['id', 'name', 'email', 'email_verified_at', 'is_admin', 'created_at'])
            ->when($search !== '', fn (Builder $query): Builder => $query->where(
                fn (Builder $query): Builder => $query
                    ->whereLike('name', "%{$search}%", caseSensitive: false)
                    ->orWhereLike('email', "%{$search}%", caseSensitive: false),
            ))
            ->when($verification === 'verified', fn (Builder $query): Builder => $query->whereNotNull('email_verified_at'))
            ->when($verification === 'unverified', fn (Builder $query): Builder => $query->whereNull('email_verified_at'))
            ->when($plan === 'pro', fn (Builder $query): Builder => $query->whereHas('planGrants', fn (Builder $query): Builder => $query->activeProAt($now)))
            ->when($plan === 'free', fn (Builder $query): Builder => $query
                ->whereDoesntHave('planGrants', fn (Builder $query): Builder => $query->activeProAt($now)))
            ->with([
                'planGrants' => fn ($query) => $query->activeProAt($now)->inEffectiveOrder(),
            ])
            ->when(
                $sort === 'oldest',
                fn (Builder $query): Builder => $query->orderBy('created_at')->orderBy('id'),
                fn (Builder $query): Builder => $query->orderByDesc('created_at')->orderByDesc('id'),
            )
            ->paginate(20)
            ->withQueryString()
            ->through(function (User $user) use ($plans): array {
                $effectivePlan = $plans->resolve($user);

                return [
                    'id' => $user->getKey(),
                    'name' => $user->name,
                    'email' => $user->email,
                    'emailVerified' => $user->email_verified_at !== null,
                    'isAdmin' => (bool) $user->is_admin,
                    'effectivePlan' => $effectivePlan->code()->value,
                    'createdAt' => $user->created_at?->toIso8601String(),
                ];
            });

        return Inertia::render('admin/users/index', [
            'admin' => $this->adminIdentity($request),
            'filters' => compact('search', 'verification', 'plan', 'sort'),
            'users' => $users,
            'summary' => [
                'total' => User::query()->count(),
                'verified' => User::query()->whereNotNull('email_verified_at')->count(),
                'pro' => UserPlanGrant::query()->activeProAt($now)->distinct()->count('user_id'),
                'admins' => User::query()->where('is_admin', true)->count(),
            ],
        ]);
    }

    public function show(Request $request, User $user, EffectivePlanResolver $plans): Response
    {
        $user->load([
            'planGrants' => fn ($query) => $query
                ->with(['createdBy:id,name,email', 'revokedBy:id,name,email'])
                ->latest('starts_at')
                ->latest('id'),
            'planGrantAudits' => fn ($query) => $query
                ->with('actor:id,name,email')
                ->latest('occurred_at')
                ->latest('id'),
        ]);
        $effectivePlan = $plans->resolve($user);

        return Inertia::render('admin/users/show', [
            'admin' => $this->adminIdentity($request),
            'managedUser' => [
                'id' => $user->getKey(),
                'name' => $user->name,
                'email' => $user->email,
                'emailVerified' => $user->email_verified_at !== null,
                'emailVerifiedAt' => $user->email_verified_at?->toIso8601String(),
                'isAdmin' => (bool) $user->is_admin,
                'createdAt' => $user->created_at?->toIso8601String(),
                'updatedAt' => $user->updated_at?->toIso8601String(),
            ],
            'currentPlan' => [
                'code' => $effectivePlan->code()->value,
                'source' => $effectivePlan->source,
                'expiresAt' => $effectivePlan->expiresAt?->toIso8601String(),
            ],
            'grants' => $user->planGrants->map(fn (UserPlanGrant $grant): array => [
                'id' => $grant->getKey(),
                'plan' => $grant->plan_code,
                'source' => $grant->source,
                'startsAt' => $grant->starts_at->toIso8601String(),
                'expiresAt' => $grant->expires_at?->toIso8601String(),
                'revokedAt' => $grant->revoked_at?->toIso8601String(),
                'reason' => $grant->reason,
                'revocationReason' => $grant->revocation_reason,
                'createdBy' => $grant->createdBy ? ['id' => $grant->createdBy->getKey(), 'name' => $grant->createdBy->name] : null,
                'revokedBy' => $grant->revokedBy ? ['id' => $grant->revokedBy->getKey(), 'name' => $grant->revokedBy->name] : null,
            ])->values(),
            'auditHistory' => $user->planGrantAudits->map(fn (PlanGrantAudit $audit): array => [
                'id' => $audit->getKey(),
                'grantId' => $audit->user_plan_grant_id,
                'action' => $audit->action->value,
                'actor' => $audit->actor ? ['id' => $audit->actor->getKey(), 'name' => $audit->actor->name] : null,
                'reason' => $audit->reason,
                'occurredAt' => $audit->occurred_at->toIso8601String(),
            ])->values(),
        ]);
    }

    /** @return array{id: int, name: string, email: string, is_admin: true} */
    private function adminIdentity(Request $request): array
    {
        $admin = $request->user();
        assert($admin instanceof User);

        return ['id' => $admin->getKey(), 'name' => $admin->name, 'email' => $admin->email, 'is_admin' => true];
    }
}
