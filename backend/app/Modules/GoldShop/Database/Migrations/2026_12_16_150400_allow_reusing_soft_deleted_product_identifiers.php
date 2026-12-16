<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('gold_products', function (Blueprint $table) {
            $table->dropUnique(['store_id', 'slug']);
            $table->dropUnique(['store_id', 'product_code']);
        });

        Schema::table('gold_products', function (Blueprint $table) {
            $table->string('deleted_key', 30)->virtualAs("IFNULL(deleted_at, '1970-01-01 00:00:00')");
            $table->unique(['store_id', 'slug', 'deleted_key'], 'gold_products_store_slug_active_unique');
            $table->unique(['store_id', 'product_code', 'deleted_key'], 'gold_products_store_code_active_unique');
        });
    }

    public function down(): void
    {
        Schema::table('gold_products', function (Blueprint $table) {
            $table->dropUnique('gold_products_store_slug_active_unique');
            $table->dropUnique('gold_products_store_code_active_unique');
            $table->dropColumn('deleted_key');
        });

        Schema::table('gold_products', function (Blueprint $table) {
            $table->unique(['store_id', 'slug']);
            $table->unique(['store_id', 'product_code']);
        });
    }
};
