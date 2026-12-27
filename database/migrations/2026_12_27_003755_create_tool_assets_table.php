<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('tool_assets', function (Blueprint $table) {
            $table->id();
            $table->string('tool_id', 120)->unique();
            $table->string('icon_path')->nullable();
            $table->string('icon_mime', 80)->nullable();
            $table->string('icon_background', 7)->default('#3B82F6');
            $table->string('artwork_path')->nullable();
            $table->string('artwork_mime', 80)->nullable();
            $table->string('artwork_alt', 200)->nullable();
            $table->foreignId('updated_by_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tool_assets');
    }
};
