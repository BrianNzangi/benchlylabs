<?php

namespace App\Services\Entitlements;

use App\Enums\AllowanceKind;
use App\Enums\PlanCode;
use App\Support\Entitlements\Allowance;
use App\Support\Entitlements\PlanDefinition;
use InvalidArgumentException;

final class PlanCatalog
{
    public function plan(PlanCode $code): PlanDefinition
    {
        $configuration = config('plans.plans.'.$code->value);

        if (! is_array($configuration)) {
            throw new InvalidArgumentException("Plan [{$code->value}] is not configured.");
        }

        return new PlanDefinition(
            code: $code,
            name: (string) $configuration['name'],
            description: (string) $configuration['description'],
            capabilities: (array) ($configuration['capabilities'] ?? []),
            allowances: collect((array) ($configuration['allowances'] ?? []))
                ->map(fn (array $allowance): Allowance => $this->allowanceFromConfiguration($allowance))
                ->all(),
        );
    }

    /** @param array{kind?: string, limit?: int} $configuration */
    private function allowanceFromConfiguration(array $configuration): Allowance
    {
        return match (AllowanceKind::tryFrom($configuration['kind'] ?? '')) {
            AllowanceKind::Unlimited => Allowance::unlimited(),
            AllowanceKind::Limited => Allowance::limited($configuration['limit'] ?? -1),
            default => Allowance::unsupported(),
        };
    }
}
