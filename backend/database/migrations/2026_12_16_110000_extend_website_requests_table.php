<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('website_requests', function (Blueprint $table) {
            $table->string('site_title', 150)->nullable()->after('type');
            $table->string('business_address', 500)->nullable()->after('business_activity');
            $table->foreignId('reviewed_by')->nullable()->after('admin_notes')->constrained('users')->nullOnDelete();
            $table->timestamp('reviewed_at')->nullable()->after('reviewed_by');
            $table->string('status', 20)->default('pending_review')->change();
        });

        // Map the old request statuses to the new centralized statuses.
        $map = [
            'pending' => 'pending_review',
            'reviewing' => 'under_review',
            'accepted' => 'approved',
            'in_progress' => 'approved',
            'completed' => 'approved',
        ];

        foreach ($map as $old => $new) {
            DB::table('website_requests')->where('status', $old)->update(['status' => $new]);
        }
    }

    public function down(): void
    {
        $map = [
            'pending_review' => 'pending',
            'under_review' => 'reviewing',
            'reviewed' => 'reviewing',
            'approved' => 'accepted',
            'cancelled' => 'rejected',
        ];

        foreach ($map as $old => $new) {
            DB::table('website_requests')->where('status', $old)->update(['status' => $new]);
        }

        Schema::table('website_requests', function (Blueprint $table) {
            $table->dropConstrainedForeignId('reviewed_by');
            $table->dropColumn(['site_title', 'business_address', 'reviewed_at']);
        });
    }
};
