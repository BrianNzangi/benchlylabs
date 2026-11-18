<?php

namespace App\Enums;

enum EntitlementKey: string
{
    case HideAds = 'ads.hide';
    case PublicToolsAccess = 'tools.public.access';
    case PremiumToolsAccess = 'tools.premium.access';
    case HigherUsageLimits = 'usage.higher_limits';
}
