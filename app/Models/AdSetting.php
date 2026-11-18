<?php

namespace App\Models;

use Database\Factories\AdSettingFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AdSetting extends Model
{
    /** @use HasFactory<AdSettingFactory> */
    use HasFactory;

    protected $guarded = ['id'];

    public static function singleton(): self
    {
        return self::query()->firstOrCreate([], [
            'ads_enabled' => (bool) config('advertising.enabled'),
            'provider' => (string) (config('advertising.provider') ?: 'adsense'),
            'adsense_client' => config('advertising.publisher_id'),
            'consent_required' => true,
        ]);
    }

    public function updatedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'updated_by_user_id');
    }

    protected function casts(): array
    {
        return [
            'ads_enabled' => 'boolean',
            'adsense_slots' => 'array',
            'adsense_test_mode' => 'boolean',
            'consent_required' => 'boolean',
        ];
    }
}
