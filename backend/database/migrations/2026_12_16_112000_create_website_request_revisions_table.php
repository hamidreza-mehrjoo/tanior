<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('website_request_revisions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('website_request_id')->constrained()->cascadeOnUpdate()->cascadeOnDelete();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('action', 40)->index();
            $table->json('changes')->nullable();
            $table->timestamps();

            $table->index(['website_request_id', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('website_request_revisions');
    }
};
