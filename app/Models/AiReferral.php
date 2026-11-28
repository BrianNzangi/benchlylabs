<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;

#[Fillable(['visited_on', 'source', 'path', 'hits'])]
class AiReferral extends Model
{
    protected function casts(): array
    {
        return [
            'visited_on' => 'immutable_date',
            'hits' => 'integer',
        ];
    }

    public static function record(string $source, string $path): void
    {
        $now = now('UTC');

        static::query()->upsert(
            [[
                'visited_on' => $now->toDateString(),
                'source' => $source,
                'path' => $path,
                'hits' => 1,
                'created_at' => $now,
                'updated_at' => $now,
            ]],
            ['visited_on', 'source', 'path'],
            ['hits' => DB::raw('ai_referrals.hits + 1'), 'updated_at' => $now],
        );
    }
}
