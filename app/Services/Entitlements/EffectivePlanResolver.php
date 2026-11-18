<?php

namespace App\Services\Entitlements;

use App\Enums\PlanCode;
use App\Enums\PlanGrantSource;
use App\Models\User;
use App\Models\UserPlanGrant;
use App\Support\Entitlements\EffectivePlan;
use Carbon\CarbonImmutable;
use Illuminate\Support\Collection;

final readonly class EffectivePlanResolver
{
    public function __construct(private PlanCatalog $catalog) {}

    public function resolve(?User $user, ?CarbonImmutable $at = null): EffectivePlan
    {
        $now = $at ?? CarbonImmutable::now('UTC');

        if (! $user) {
            return $this->free();
        }

        $grant = $user->relationLoaded('planGrants')
            ? $this->effectiveGrantFrom($user->planGrants, $now)
            : UserPlanGrant::query()
                ->whereBelongsTo($user)
                ->activeProAt($now)
                ->inEffectiveOrder()
                ->first();

        if ($grant) {
            return new EffectivePlan(
                definition: $this->catalog->plan(PlanCode::Pro),
                source: $grant->source,
                expiresAt: $grant->expires_at,
            );
        }

        return $this->free();
    }

    /** @param Collection<int, UserPlanGrant> $grants */
    private function effectiveGrantFrom(Collection $grants, CarbonImmutable $at): ?UserPlanGrant
    {
        return $grants
            ->filter(fn (UserPlanGrant $grant): bool => $grant->plan_code === PlanCode::Pro->value
                && $grant->source === PlanGrantSource::Admin->value
                && $grant->starts_at->lessThanOrEqualTo($at)
                && $grant->revoked_at === null
                && ($grant->expires_at === null || $grant->expires_at->greaterThan($at)))
            ->sort(function (UserPlanGrant $left, UserPlanGrant $right): int {
                if (($left->expires_at === null) !== ($right->expires_at === null)) {
                    return $left->expires_at === null ? -1 : 1;
                }

                return ($right->expires_at?->getTimestamp() <=> $left->expires_at?->getTimestamp())
                    ?: ($right->getKey() <=> $left->getKey());
            })
            ->first();
    }

    private function free(): EffectivePlan
    {
        return new EffectivePlan($this->catalog->plan(PlanCode::Free), 'fallback');
    }
}
