<?php

namespace App\Support\Tools;

enum ToolFunction: string
{
    case Organize = 'organize';
    case Optimize = 'optimize';
    case Convert = 'convert';
    case Edit = 'edit';
    case Security = 'security';
    case Intelligence = 'intelligence';
    case Create = 'create';

    public function label(): string
    {
        return match ($this) {
            self::Organize => 'Organize',
            self::Optimize => 'Optimize',
            self::Convert => 'Convert',
            self::Edit => 'Edit',
            self::Security => 'Security',
            self::Intelligence => 'Intelligence',
            self::Create => 'Create',
        };
    }
}
