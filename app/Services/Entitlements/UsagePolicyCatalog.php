<?php

namespace App\Services\Entitlements;

use App\Enums\UsageEnforcementMode;
use App\Enums\UsageMeasurementEvent;
use App\Enums\UsageWindow;
use App\Support\Entitlements\Allowance;
use App\Support\Entitlements\UsagePolicy;

final class UsagePolicyCatalog
{
    public function publicServerTool(): UsagePolicy
    {
        return new UsagePolicy(
            measurement: UsageMeasurementEvent::Succeeded,
            window: UsageWindow::None,
            allowance: Allowance::unlimited(),
            enforcement: UsageEnforcementMode::Disabled,
        );
    }

    public function browserOnlyTool(): UsagePolicy
    {
        return new UsagePolicy(
            measurement: UsageMeasurementEvent::Unsupported,
            window: UsageWindow::None,
            allowance: Allowance::unsupported(),
            enforcement: UsageEnforcementMode::Disabled,
        );
    }
}
