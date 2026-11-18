<?php

namespace App\Models;

use App\Enums\PlanGrantAuditAction;
use Database\Factories\PlanGrantAuditFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PlanGrantAudit extends Model
{
    /** @use HasFactory<PlanGrantAuditFactory> */
    use HasFactory;

    protected $guarded = [
        'id',
        'user_plan_grant_id',
        'target_user_id',
        'actor_user_id',
        'action',
        'previous_state',
        'new_state',
        'reason',
        'occurred_at',
    ];

    public function grant(): BelongsTo
    {
        return $this->belongsTo(UserPlanGrant::class, 'user_plan_grant_id');
    }

    public function targetUser(): BelongsTo
    {
        return $this->belongsTo(User::class, 'target_user_id');
    }

    public function actor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'actor_user_id');
    }

    protected function casts(): array
    {
        return [
            'action' => PlanGrantAuditAction::class,
            'previous_state' => 'array',
            'new_state' => 'array',
            'occurred_at' => 'immutable_datetime',
        ];
    }
}
