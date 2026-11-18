<?php

namespace App\Support\Entitlements;

use App\Enums\AllowanceKind;
use InvalidArgumentException;

final readonly class Allowance
{
    private function __construct(public AllowanceKind $kind, public ?int $limit = null)
    {
        if ($kind === AllowanceKind::Limited && ($limit === null || $limit < 0)) {
            throw new InvalidArgumentException('A limited allowance requires a non-negative limit.');
        }

        if ($kind !== AllowanceKind::Limited && $limit !== null) {
            throw new InvalidArgumentException('Only limited allowances may define a limit.');
        }
    }

    public static function unsupported(): self
    {
        return new self(AllowanceKind::Unsupported);
    }

    public static function unlimited(): self
    {
        return new self(AllowanceKind::Unlimited);
    }

    public static function limited(int $limit): self
    {
        return new self(AllowanceKind::Limited, $limit);
    }
}
