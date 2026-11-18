<?php

namespace App\Services\Entitlements;

use App\Enums\EntitlementKey;
use App\Models\User;
use App\Support\Entitlements\Allowance;
use App\Support\Entitlements\EffectivePlan;

final readonly class EntitlementService
{
    public function __construct(private EffectivePlanResolver $resolver) {}

    public function effectivePlan(?User $user): EffectivePlan
    {
        return $this->resolver->resolve($user);
    }

    public function can(?User $user, EntitlementKey $capability): bool
    {
        return $this->effectivePlan($user)->definition->can($capability);
    }

    public function allowance(?User $user, EntitlementKey $capability): Allowance
    {
        return $this->effectivePlan($user)->definition->allowance($capability);
    }

    public function isAdFree(?User $user): bool
    {
        return $this->can($user, EntitlementKey::HideAds);
    }
}
