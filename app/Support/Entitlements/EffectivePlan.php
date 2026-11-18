<?php

namespace App\Support\Entitlements;

use App\Enums\PlanCode;
use Carbon\CarbonImmutable;

final readonly class EffectivePlan
{
    public function __construct(
        public PlanDefinition $definition,
        public string $source,
        public ?CarbonImmutable $expiresAt = null,
    ) {}

    public function code(): PlanCode
    {
        return $this->definition->code;
    }
}
