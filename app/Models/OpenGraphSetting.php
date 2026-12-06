<?php

namespace App\Models;

use Database\Factories\OpenGraphSettingFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class OpenGraphSetting extends Model
{
    /** @use HasFactory<OpenGraphSettingFactory> */
    use HasFactory;

    protected $guarded = ['id'];

    public function updatedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'updated_by_user_id');
    }
}
