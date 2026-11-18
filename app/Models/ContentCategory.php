<?php

namespace App\Models;

use Database\Factories\ContentCategoryFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ContentCategory extends Model
{
    /** @use HasFactory<ContentCategoryFactory> */
    use HasFactory;

    protected $guarded = ['id'];

    public function articles()
    {
        return $this->hasMany(Article::class, 'category_id');
    }
}
