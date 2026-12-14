<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Requests are no longer only website designs. Add a type and let the
     * business fields stay empty for the other request types.
     */
    public function up(): void
    {
        Schema::table('website_requests', function (Blueprint $table) {
            $table->string('type', 40)->default('website_design')->after('user_id')->index();
            $table->string('business_name', 150)->nullable()->change();
            $table->string('business_activity', 150)->nullable()->change();
            $table->string('website_type', 40)->nullable()->change();
        });
    }

    /**
     * Reverse the migration. The nullable columns are kept on purpose so that
     * existing non-design requests keep their data.
     */
    public function down(): void
    {
        Schema::table('website_requests', function (Blueprint $table) {
            $table->dropIndex(['type']);
            $table->dropColumn('type');
        });
    }
};
