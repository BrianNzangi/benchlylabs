<?php

namespace App\Models;

use Carbon\CarbonInterface;
use Database\Factories\UserPlanGrantFactory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class UserPlanGrant extends Model
{
    /** @use HasFactory<UserPlanGrantFactory> */
    use HasFactory;

    protected $guarded = [
        'id',
        'user_id',
        'plan_code',
        'source',
        'starts_at',
        'expires_at',
        'revoked_at',
        'created_by_user_id',
        'revoked_by_user_id',
        'reason',
        'revocation_reason',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function createdBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by_user_id');
    }

    public function revokedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'revoked_by_user_id');
    }

    public function audits(): HasMany
    {
        return $this->hasMany(PlanGrantAudit::class);
    }

    public function scopeActiveProAt(Builder $query, CarbonInterface $at): Builder
    {
        return $query
            ->where('plan_code', 'pro')
            ->where('source', 'admin')
            ->where('starts_at', '<=', $at)
            ->whereNull('revoked_at')
            ->where(fn (Builder $query): Builder => $query
                ->whereNull('expires_at')
                ->orWhere('expires_at', '>', $at));
    }

    public function scopeInEffectiveOrder(Builder $query): Builder
    {
        return $query
            ->orderByRaw('expires_at IS NULL DESC')
            ->latest('expires_at')
            ->latest('id');
    }

    protected function casts(): array
    {
        return [
            'starts_at' => 'immutable_datetime',
            'expires_at' => 'immutable_datetime',
            'revoked_at' => 'immutable_datetime',
        ];
    }
}
