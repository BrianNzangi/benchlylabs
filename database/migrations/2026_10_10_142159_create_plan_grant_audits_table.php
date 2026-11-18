<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('plan_grant_audits', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_plan_grant_id')->constrained()->restrictOnDelete();
            $table->foreignId('target_user_id')->constrained('users')->restrictOnDelete();
            $table->foreignId('actor_user_id')->nullable()->constrained('users')->restrictOnDelete();
            $table->string('action', 48);
            $table->json('previous_state')->nullable();
            $table->json('new_state');
            $table->string('reason', 500)->nullable();
            $table->timestampTz('occurred_at');
            $table->timestamps();

            $table->index(['target_user_id', 'occurred_at', 'id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('plan_grant_audits');
    }
};
