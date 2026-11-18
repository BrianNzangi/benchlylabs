<?php

namespace App\Enums;

enum AllowanceKind: string
{
    case Unsupported = 'unsupported';
    case Unlimited = 'unlimited';
    case Limited = 'limited';
}
