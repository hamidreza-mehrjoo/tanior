<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('website_request_contacts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('website_request_id')->constrained()->cascadeOnUpdate()->cascadeOnDelete();
            $table->string('title', 100);
            $table->string('phone_number', 20);
            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->timestamps();

            $table->index(['website_request_id', 'sort_order']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('website_request_contacts');
    }
};
