<?php

use App\Enums\AllowanceKind;
use App\Enums\EntitlementKey;
use App\Enums\PlanCode;
use App\Enums\UsageEnforcementMode;
use App\Enums\UsageMeasurementEvent;
use App\Services\Entitlements\PlanCatalog;
use App\Services\Entitlements\UsagePolicyCatalog;
use App\Support\Entitlements\Allowance;

test('catalog defines stable Free and Pro capabilities with safe allowance defaults', function () {
    $catalog = new PlanCatalog;
    $free = $catalog->plan(PlanCode::Free);
    $pro = $catalog->plan(PlanCode::Pro);

    expect($free->code)->toBe(PlanCode::Free)
        ->and($free->can(EntitlementKey::PublicToolsAccess))->toBeTrue()
        ->and($free->can(EntitlementKey::HideAds))->toBeFalse()
        ->and($free->can(EntitlementKey::PremiumToolsAccess))->toBeFalse()
        ->and($free->allowance(EntitlementKey::HigherUsageLimits)->kind)->toBe(AllowanceKind::Unsupported)
        ->and($pro->code)->toBe(PlanCode::Pro)
        ->and($pro->can(EntitlementKey::HideAds))->toBeTrue()
        ->and($pro->can(EntitlementKey::PremiumToolsAccess))->toBeTrue();
});

test('allowance contract distinguishes unsupported unlimited and limited values', function () {
    expect(Allowance::unsupported()->kind)->toBe(AllowanceKind::Unsupported)
        ->and(Allowance::unlimited()->kind)->toBe(AllowanceKind::Unlimited)
        ->and(Allowance::limited(10)->kind)->toBe(AllowanceKind::Limited)
        ->and(Allowance::limited(10)->limit)->toBe(10);
});

test('existing usage policies remain disabled without fabricating browser measurements', function () {
    $catalog = new UsagePolicyCatalog;
    $server = $catalog->publicServerTool();
    $browser = $catalog->browserOnlyTool();

    expect($server->enforcement)->toBe(UsageEnforcementMode::Disabled)
        ->and($server->allowance->kind)->toBe(AllowanceKind::Unlimited)
        ->and($browser->enforcement)->toBe(UsageEnforcementMode::Disabled)
        ->and($browser->measurement)->toBe(UsageMeasurementEvent::Unsupported)
        ->and($browser->allowance->kind)->toBe(AllowanceKind::Unsupported);
});
