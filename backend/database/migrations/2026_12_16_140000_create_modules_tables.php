<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Foundation for the future Module Registry. Modules are never assigned to a
 * website request or during request review, and nothing is auto-assigned when
 * a store is created.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('modules', function (Blueprint $table) {
            $table->id();
            $table->string('name', 150);
            $table->string('slug', 100)->unique();
            $table->string('version', 30)->default('1.0.0');
            $table->text('description')->nullable();
            $table->json('manifest')->nullable();
            $table->boolean('is_active')->default(true)->index();
            $table->timestamps();
        });

        Schema::create('store_modules', function (Blueprint $table) {
            $table->id();
            $table->foreignId('store_id')->constrained()->cascadeOnUpdate()->cascadeOnDelete();
            $table->foreignId('module_id')->constrained()->cascadeOnUpdate()->cascadeOnDelete();
            $table->boolean('is_active')->default(false);
            $table->timestamp('assigned_at')->nullable();
            $table->timestamps();

            $table->unique(['store_id', 'module_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('store_modules');
        Schema::dropIfExists('modules');
    }
};
