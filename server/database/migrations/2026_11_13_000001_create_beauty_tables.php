<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        foreach (['skin_analyses', 'beauty_products', 'beauty_routines', 'makeup_looks'] as $name) {
            Schema::create($name, function (Blueprint $table) {
                $table->id();
                $table->string('user_id')->index();
                $table->json('data');
                $table->dateTime('created_at', 3)->useCurrent();
            });
        }
        Schema::create('beauty_profiles', function (Blueprint $table) {
            $table->string('user_id')->primary();
            $table->json('data');
            $table->dateTime('updated_at', 3)->useCurrent();
        });
        Schema::create('beauty_reminders', function (Blueprint $table) {
            $table->string('user_id')->primary();
            $table->json('data');
        });
        Schema::create('beauty_usage', function (Blueprint $table) {
            $table->string('user_id');
            $table->string('period', 7);
            $table->unsignedInteger('used')->default(0);
            $table->primary(['user_id', 'period']);
        });
        Schema::create('legacy_imports', function (Blueprint $table) {
            $table->string('source')->primary();
            $table->json('counts');
            $table->timestamp('completed_at')->useCurrent();
        });
    }

    public function down(): void
    {
        // Deliberately no destructive rollback for migrated personal data.
        throw new RuntimeException('Automatic deletion of migrated beauty data is disabled.');
    }
};
