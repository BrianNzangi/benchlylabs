<?php

namespace App\Support\Entitlements;

use App\Enums\EntitlementKey;
use App\Enums\PlanCode;

final readonly class PlanDefinition
{
    /**
     * @param  array<string, bool>  $capabilities
     * @param  array<string, Allowance>  $allowances
     */
    public function __construct(
        public PlanCode $code,
        public string $name,
        public string $description,
        private array $capabilities,
        private array $allowances,
    ) {}

    public function can(EntitlementKey $key): bool
    {
        return $this->capabilities[$key->value] ?? false;
    }

    public function allowance(EntitlementKey $key): Allowance
    {
        return $this->allowances[$key->value] ?? Allowance::unsupported();
    }
}
