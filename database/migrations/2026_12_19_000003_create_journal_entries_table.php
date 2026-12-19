<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('journal_entries', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->unsignedBigInteger('artwork_id');
            $table->string('chapter', 24);
            $table->text('title');
            $table->text('artist');
            $table->text('artwork_date');
            $table->text('medium');
            $table->text('image_url')->nullable();
            $table->text('source_url');
            $table->text('note');
            $table->timestamps();
            $table->unique(['user_id', 'artwork_id']);
            $table->index(['user_id', 'updated_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('journal_entries');
    }
};
