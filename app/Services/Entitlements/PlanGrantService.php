<?php

namespace App\Services\Entitlements;

use App\Enums\PlanCode;
use App\Enums\PlanGrantAuditAction;
use App\Enums\PlanGrantSource;
use App\Models\PlanGrantAudit;
use App\Models\User;
use App\Models\UserPlanGrant;
use Carbon\CarbonImmutable;
use DomainException;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

class PlanGrantService
{
    public function grantPro(
        User $targetUser,
        ?CarbonImmutable $expiresAt,
        ?string $reason = null,
        ?User $actor = null,
        ?CarbonImmutable $at = null,
    ): UserPlanGrant {
        $now = ($at ?? CarbonImmutable::now('UTC'))->utc();

        if ($expiresAt?->lessThanOrEqualTo($now)) {
            throw new DomainException('The expiration must be later than the grant start time.');
        }

        return DB::transaction(function () use ($targetUser, $expiresAt, $reason, $actor, $now): UserPlanGrant {
            User::query()->whereKey($targetUser->getKey())->lockForUpdate()->firstOrFail();

            if ($targetUser->planGrants()->activeProAt($now)->lockForUpdate()->exists()) {
                throw new DomainException('This user already has active Pro access. Revoke the existing grant before creating another.');
            }

            $grant = $targetUser->planGrants()->make();
            $grant->plan_code = PlanCode::Pro->value;
            $grant->source = PlanGrantSource::Admin->value;
            $grant->created_by_user_id = $actor?->getKey();
            $grant->reason = $reason;
            $grant->starts_at = $now;
            $grant->expires_at = $expiresAt?->utc();
            $grant->save();

            $this->recordAudit(
                grant: $grant,
                action: PlanGrantAuditAction::Created,
                actor: $actor,
                previousState: null,
                newState: $this->state($grant),
                reason: $reason,
                occurredAt: $now,
            );

            return $grant;
        }, attempts: 3);
    }

    public function revoke(
        User $targetUser,
        UserPlanGrant $grant,
        ?string $reason = null,
        ?User $actor = null,
        ?CarbonImmutable $at = null,
    ): UserPlanGrant {
        $now = ($at ?? CarbonImmutable::now('UTC'))->utc();

        return DB::transaction(function () use ($targetUser, $grant, $reason, $actor, $now): UserPlanGrant {
            $lockedGrant = UserPlanGrant::query()
                ->whereBelongsTo($targetUser)
                ->whereKey($grant->getKey())
                ->where('plan_code', PlanCode::Pro->value)
                ->where('source', PlanGrantSource::Admin->value)
                ->lockForUpdate()
                ->firstOrFail();

            if ($lockedGrant->revoked_at !== null) {
                return $lockedGrant;
            }

            $previousState = $this->state($lockedGrant);
            $lockedGrant->revoked_at = $now;
            $lockedGrant->revoked_by_user_id = $actor?->getKey();
            $lockedGrant->revocation_reason = $reason;
            $lockedGrant->save();

            $this->recordAudit(
                grant: $lockedGrant,
                action: PlanGrantAuditAction::Revoked,
                actor: $actor,
                previousState: $previousState,
                newState: $this->state($lockedGrant),
                reason: $reason,
                occurredAt: $now,
            );

            return $lockedGrant;
        }, attempts: 3);
    }

    /** @return Collection<int, UserPlanGrant> */
    public function revokeAllActivePro(User $targetUser, ?User $actor = null, ?CarbonImmutable $at = null): Collection
    {
        $now = ($at ?? CarbonImmutable::now('UTC'))->utc();

        return DB::transaction(function () use ($targetUser, $actor, $now): Collection {
            $grants = $targetUser->planGrants()->activeProAt($now)->inEffectiveOrder()->lockForUpdate()->get();

            return $grants->map(fn (UserPlanGrant $grant): UserPlanGrant => $this->revoke(
                targetUser: $targetUser,
                grant: $grant,
                reason: 'Revoked through the plans:revoke-pro command.',
                actor: $actor,
                at: $now,
            ));
        }, attempts: 3);
    }

    /** @return array<string, int|string|null> */
    private function state(UserPlanGrant $grant): array
    {
        return [
            'plan_code' => $grant->plan_code,
            'source' => $grant->source,
            'starts_at' => $grant->starts_at?->toIso8601String(),
            'expires_at' => $grant->expires_at?->toIso8601String(),
            'revoked_at' => $grant->revoked_at?->toIso8601String(),
            'created_by_user_id' => $grant->created_by_user_id,
            'revoked_by_user_id' => $grant->revoked_by_user_id,
        ];
    }

    /** @param array<string, int|string|null>|null $previousState
     * @param  array<string, int|string|null>  $newState
     */
    private function recordAudit(
        UserPlanGrant $grant,
        PlanGrantAuditAction $action,
        ?User $actor,
        ?array $previousState,
        array $newState,
        ?string $reason,
        CarbonImmutable $occurredAt,
    ): void {
        $audit = new PlanGrantAudit;
        $audit->user_plan_grant_id = $grant->getKey();
        $audit->target_user_id = $grant->user_id;
        $audit->actor_user_id = $actor?->getKey();
        $audit->action = $action;
        $audit->previous_state = $previousState;
        $audit->new_state = $newState;
        $audit->reason = $reason;
        $audit->occurred_at = $occurredAt;
        $audit->save();
    }
}
