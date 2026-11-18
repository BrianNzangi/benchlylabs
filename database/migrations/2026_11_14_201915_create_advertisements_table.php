<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('advertisements', function (Blueprint $table) {
            $table->id();
            $table->string('name', 120);
            $table->string('provider', 20)->default('custom');
            $table->string('placement', 40);
            $table->string('format', 10)->default('image');
            $table->string('image_url', 2048)->nullable();
            $table->string('image_path', 255)->nullable();
            $table->string('target_url', 2048)->nullable();
            $table->string('alt_text', 200)->nullable();
            $table->longText('creative_html')->nullable();
            $table->boolean('is_active')->default(false);
            $table->timestampTz('starts_at')->nullable();
            $table->timestampTz('ends_at')->nullable();
            $table->unsignedInteger('priority')->default(0);
            $table->unsignedBigInteger('clicks')->default(0);
            $table->foreignId('created_by_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['placement', 'is_active', 'starts_at', 'ends_at']);
            $table->index('provider');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('advertisements');
    }
};
