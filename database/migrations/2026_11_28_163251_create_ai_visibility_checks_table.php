<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('ai_visibility_checks', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('engine', 40);
            $table->text('prompt');
            $table->date('checked_on');
            $table->boolean('brand_cited')->default(false);
            $table->json('cited_domains')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->index(['checked_on', 'engine']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ai_visibility_checks');
    }
};
