<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('ad_settings', function (Blueprint $table) {
            $table->id();
            $table->boolean('ads_enabled')->default(false);
            $table->string('provider', 20)->default('adsense');
            $table->string('adsense_client', 40)->nullable();
            $table->json('adsense_slots')->nullable();
            $table->boolean('adsense_test_mode')->default(false);
            $table->boolean('consent_required')->default(true);
            $table->string('ads_txt_publisher', 40)->nullable();
            $table->foreignId('updated_by_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ad_settings');
    }
};
