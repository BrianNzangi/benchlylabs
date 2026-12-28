<?php

namespace App\Support\Tools;

enum ToolFunction: string
{
    case Convert = 'convert';
    case Edit = 'edit';
    case Optimize = 'optimize';
    case Security = 'security';
    case Extract = 'extract';
    case Create = 'create';

    public function label(): string
    {
        return match ($this) {
            self::Convert => 'Convert',
            self::Edit => 'Edit',
            self::Optimize => 'Compress and optimize',
            self::Security => 'Protect',
            self::Extract => 'Extract',
            self::Create => 'Create documents',
        };
    }
}
