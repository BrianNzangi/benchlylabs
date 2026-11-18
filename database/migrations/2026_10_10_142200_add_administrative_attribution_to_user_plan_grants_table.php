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
        Schema::table('user_plan_grants', function (Blueprint $table) {
            $table->foreignId('created_by_user_id')->nullable()->after('source')->constrained('users')->restrictOnDelete();
            $table->string('reason', 500)->nullable()->after('created_by_user_id');
            $table->foreignId('revoked_by_user_id')->nullable()->after('revoked_at')->constrained('users')->restrictOnDelete();
            $table->string('revocation_reason', 500)->nullable()->after('revoked_by_user_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('user_plan_grants', function (Blueprint $table) {
            $table->dropConstrainedForeignId('created_by_user_id');
            $table->dropConstrainedForeignId('revoked_by_user_id');
            $table->dropColumn(['reason', 'revocation_reason']);
        });
    }
};
