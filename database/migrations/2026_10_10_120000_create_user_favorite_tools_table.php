<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('user_favorite_tools', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('tool_key', 80);
            $table->timestamp('created_at')->useCurrent();

            $table->unique(['user_id', 'tool_key']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('user_favorite_tools');
    }
};
