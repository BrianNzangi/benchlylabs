<?php

namespace App\Models;

use App\Enums\ContentStatus;
use Database\Factories\PageFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Page extends Model
{
    /** @use HasFactory<PageFactory> */
    use HasFactory;

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return ['status' => ContentStatus::class, 'published_at' => 'immutable_datetime', 'scheduled_at' => 'immutable_datetime'];
    }

    public function scopePublic($query)
    {
        return $query->where('status', ContentStatus::Published)->where('published_at', '<=', now());
    }
}
