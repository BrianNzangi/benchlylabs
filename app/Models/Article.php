<?php

namespace App\Models;

use App\Enums\ContentStatus;
use Database\Factories\ArticleFactory;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Storage;

class Article extends Model
{
    /** @use HasFactory<ArticleFactory> */
    use HasFactory;

    protected $guarded = ['id'];

    protected $appends = ['featured_image_url'];

    protected function casts(): array
    {
        return ['status' => ContentStatus::class, 'featured' => 'boolean', 'published_at' => 'immutable_datetime', 'scheduled_at' => 'immutable_datetime'];
    }

    protected function featuredImageUrl(): Attribute
    {
        return Attribute::get(function (): ?string {
            if (! $this->featured_image) {
                return null;
            }

            if (str_starts_with($this->featured_image, 'http://') || str_starts_with($this->featured_image, 'https://')) {
                return $this->featured_image;
            }

            return Storage::disk('articles')->url($this->featured_image);
        });
    }

    public function author(): BelongsTo
    {
        return $this->belongsTo(User::class, 'author_id');
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(ContentCategory::class);
    }

    public function scopePublic($query)
    {
        return $query->where('status', ContentStatus::Published)->where('published_at', '<=', now());
    }
}
