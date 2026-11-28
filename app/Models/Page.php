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

    /**
     * Pages reserved for site chrome rather than editorial guides.
     *
     * @var list<string>
     */
    public const RESERVED_SLUGS = ['about', 'terms-of-use', 'privacy-policy'];

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return ['status' => ContentStatus::class, 'published_at' => 'immutable_datetime', 'scheduled_at' => 'immutable_datetime'];
    }

    public function scopePublic($query)
    {
        return $query->where('status', ContentStatus::Published)->where('published_at', '<=', now());
    }

    public function scopeGuides($query)
    {
        return $this->scopePublic($query)->whereNotIn('slug', self::RESERVED_SLUGS);
    }
}
