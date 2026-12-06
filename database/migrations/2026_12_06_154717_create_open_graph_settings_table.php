<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('open_graph_settings', function (Blueprint $table) {
            $table->id();
            $table->string('key', 120)->unique();
            $table->string('scope', 20);
            $table->string('tool_id', 120)->nullable();
            $table->string('title', 120)->nullable();
            $table->string('description', 300)->nullable();
            $table->string('image_path')->nullable();
            $table->string('image_alt', 200)->nullable();
            $table->foreignId('updated_by_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['scope', 'tool_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('open_graph_settings');
    }
};
