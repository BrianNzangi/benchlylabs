<?php

namespace App\Support\Entitlements;

use App\Enums\UsageEnforcementMode;
use App\Enums\UsageMeasurementEvent;
use App\Enums\UsageWindow;

final readonly class UsagePolicy
{
    public function __construct(
        public UsageMeasurementEvent $measurement,
        public UsageWindow $window,
        public Allowance $allowance,
        public UsageEnforcementMode $enforcement,
    ) {}
}
