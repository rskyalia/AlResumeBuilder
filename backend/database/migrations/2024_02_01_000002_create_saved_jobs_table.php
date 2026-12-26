<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('saved_jobs', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('user_id')->constrained()->cascadeOnDelete();
            $table->foreignUuid('resume_id')->nullable()->constrained()->nullOnDelete();
            $table->string('job_title');
            $table->string('company_name')->nullable();
            $table->text('job_url');
            $table->string('source')->default('linkedin'); // linkedin, indeed, jobstreet, etc.
            $table->string('location')->nullable();
            $table->string('employment_type')->nullable();
            $table->text('notes')->nullable();
            $table->enum('application_status', [
                'interested',
                'preparing',
                'applied',
                'interview',
                'rejected',
                'accepted',
            ])->default('interested');
            $table->timestamp('saved_at')->useCurrent();
            $table->timestamps();

            // Index for common queries
            $table->index(['user_id', 'application_status']);
            $table->index(['user_id', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('saved_jobs');
    }
};
