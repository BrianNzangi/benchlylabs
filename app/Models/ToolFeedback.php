<?php

namespace App\Models;

use Database\Factories\ToolFeedbackFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ToolFeedback extends Model
{
    /** @use HasFactory<ToolFeedbackFactory> */
    use HasFactory;

    public const RATING_MIN = 1;

    public const RATING_MAX = 5;

    protected $table = 'tool_feedback';

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'rating' => 'integer',
        ];
    }
}
