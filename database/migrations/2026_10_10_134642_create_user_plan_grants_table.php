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
        Schema::create('user_plan_grants', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('plan_code', 24);
            $table->string('source', 24);
            $table->timestampTz('starts_at');
            $table->timestampTz('expires_at')->nullable();
            $table->timestampTz('revoked_at')->nullable();
            $table->timestamps();

            $table->index(['user_id', 'plan_code', 'starts_at']);
            $table->index(['user_id', 'revoked_at', 'expires_at']);
        });

        if (Schema::getConnection()->getDriverName() === 'pgsql') {
            Schema::getConnection()->statement("ALTER TABLE user_plan_grants ADD CONSTRAINT user_plan_grants_plan_code_check CHECK (plan_code IN ('pro'))");
            Schema::getConnection()->statement("ALTER TABLE user_plan_grants ADD CONSTRAINT user_plan_grants_source_check CHECK (source IN ('admin'))");
            Schema::getConnection()->statement('ALTER TABLE user_plan_grants ADD CONSTRAINT user_plan_grants_expiration_check CHECK (expires_at IS NULL OR expires_at > starts_at)');
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('user_plan_grants');
    }
};
