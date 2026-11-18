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
        Schema::create('analytics_events', function (Blueprint $table) {
            $table->id();
            $table->string('event_type', 40);
            $table->string('tool_key', 80);
            $table->string('category_key', 40);
            $table->string('outcome', 24);
            $table->timestampTz('started_at');
            $table->timestampTz('completed_at')->nullable();
            $table->unsignedInteger('duration_ms')->nullable();
            $table->timestampTz('downloaded_at')->nullable();
            $table->timestamps();

            $table->index(['event_type', 'started_at']);
            $table->index(['tool_key', 'started_at']);
            $table->index(['category_key', 'started_at']);
            $table->index(['outcome', 'started_at']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('analytics_events');
    }
};
