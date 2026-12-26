<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('gold_products', function (Blueprint $table) {
            $table->decimal('tax_percent', 5, 2)->default(0)->after('workmanship_value');
            $table->decimal('sale_profit', 15, 2)->default(0)->after('tax_percent');
            $table->decimal('accessories', 15, 2)->default(0)->after('sale_profit');
        });
    }

    public function down(): void
    {
        Schema::table('gold_products', function (Blueprint $table) {
            $table->dropColumn(['tax_percent', 'sale_profit', 'accessories']);
        });
    }
};
