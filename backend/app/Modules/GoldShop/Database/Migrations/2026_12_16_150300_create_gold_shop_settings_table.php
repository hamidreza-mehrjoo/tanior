<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('gold_shop_settings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('store_id')->unique()->constrained()->cascadeOnUpdate()->cascadeOnDelete();
            $table->string('shop_display_name', 150)->nullable();
            $table->string('currency', 10)->default('IRT');
            $table->unsignedSmallInteger('default_purity')->nullable();
            $table->boolean('show_product_weight')->default(true);
            $table->boolean('show_workmanship')->default(true);
            $table->boolean('show_product_code')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('gold_shop_settings');
    }
};
