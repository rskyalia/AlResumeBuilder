<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('job_search_preferences', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('user_id')->constrained()->cascadeOnDelete();
            $table->foreignUuid('resume_id')->constrained()->cascadeOnDelete();
            $table->string('target_position')->nullable();
            $table->string('preferred_location')->nullable();
            $table->json('employment_types')->nullable();
            $table->string('experience_level')->nullable();
            $table->json('search_keywords')->nullable();
            $table->timestamps();

            // A user can have one preference set per resume
            $table->unique(['user_id', 'resume_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('job_search_preferences');
    }
};
