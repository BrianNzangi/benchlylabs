<?php

namespace App\Enums;

enum UsageEnforcementMode: string
{
    case Disabled = 'disabled';
    case Observe = 'observe';
    case Enforced = 'enforced';
}
