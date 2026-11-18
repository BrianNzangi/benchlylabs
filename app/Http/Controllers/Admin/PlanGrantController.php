<?php

namespace App\Http\Controllers\Admin;

use App\Enums\PlanGrantDuration;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\RevokePlanGrantRequest;
use App\Http\Requests\Admin\StorePlanGrantRequest;
use App\Models\User;
use App\Models\UserPlanGrant;
use App\Services\Entitlements\PlanGrantService;
use Carbon\CarbonImmutable;
use DomainException;
use Illuminate\Http\RedirectResponse;

class PlanGrantController extends Controller
{
    public function store(StorePlanGrantRequest $request, User $user, PlanGrantService $grants): RedirectResponse
    {
        $admin = $request->user();
        assert($admin instanceof User);
        $duration = PlanGrantDuration::from((string) $request->validated('duration'));
        $startsAt = CarbonImmutable::now('UTC');

        try {
            $grants->grantPro(
                targetUser: $user,
                expiresAt: $duration->expiresAt($startsAt),
                reason: $request->validated('reason'),
                actor: $admin,
                at: $startsAt,
            );
        } catch (DomainException $exception) {
            return back()->withErrors(['duration' => $exception->getMessage()]);
        }

        return redirect()->route('admin.users.show', $user)->with('status', 'Pro access granted.');
    }

    public function revoke(
        RevokePlanGrantRequest $request,
        User $user,
        UserPlanGrant $planGrant,
        PlanGrantService $grants,
    ): RedirectResponse {
        $admin = $request->user();
        assert($admin instanceof User);

        $grants->revoke(
            targetUser: $user,
            grant: $planGrant,
            reason: $request->validated('reason'),
            actor: $admin,
        );

        return redirect()->route('admin.users.show', $user)->with('status', 'Pro access revoked.');
    }
}
