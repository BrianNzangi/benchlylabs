<?php

use App\Enums\EntitlementKey;
use App\Enums\PlanCode;

return [
    'plans' => [
        PlanCode::Free->value => [
            'name' => 'Free',
            'description' => "Your account includes access to Benchly Labs' public tools.",
            'capabilities' => [
                EntitlementKey::HideAds->value => false,
                EntitlementKey::PublicToolsAccess->value => true,
                EntitlementKey::PremiumToolsAccess->value => false,
                EntitlementKey::HigherUsageLimits->value => false,
            ],
            'allowances' => [],
        ],
        PlanCode::Pro->value => [
            'name' => 'Pro',
            'description' => 'Your account has Pro access, including an ad-free experience.',
            'capabilities' => [
                EntitlementKey::HideAds->value => true,
                EntitlementKey::PublicToolsAccess->value => true,
                EntitlementKey::PremiumToolsAccess->value => true,
                EntitlementKey::HigherUsageLimits->value => true,
            ],
            'allowances' => [],
        ],
    ],
];
