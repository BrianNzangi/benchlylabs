<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['user_id', 'engine', 'prompt', 'checked_on', 'brand_cited', 'cited_domains', 'notes'])]
class AiVisibilityCheck extends Model
{
    use HasFactory;

    protected function casts(): array
    {
        return [
            'checked_on' => 'immutable_date',
            'brand_cited' => 'boolean',
            'cited_domains' => 'array',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
