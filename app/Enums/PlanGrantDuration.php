<?php

namespace App\Enums;

use Carbon\CarbonImmutable;

enum PlanGrantDuration: string
{
    case SevenDays = '7_days';
    case ThirtyDays = '30_days';
    case NinetyDays = '90_days';
    case OneYear = '1_year';
    case Indefinite = 'indefinite';

    public function expiresAt(CarbonImmutable $startsAt): ?CarbonImmutable
    {
        return match ($this) {
            self::SevenDays => $startsAt->addDays(7),
            self::ThirtyDays => $startsAt->addDays(30),
            self::NinetyDays => $startsAt->addDays(90),
            self::OneYear => $startsAt->addYear(),
            self::Indefinite => null,
        };
    }
}
