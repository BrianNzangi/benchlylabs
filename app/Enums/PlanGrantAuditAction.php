<?php

namespace App\Enums;

enum PlanGrantAuditAction: string
{
    case Created = 'plan_grant.created';
    case Revoked = 'plan_grant.revoked';
}
