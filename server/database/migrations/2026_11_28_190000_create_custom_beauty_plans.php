<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('beauty_plans', function (Blueprint $table) {
            $table->string('code', 80)->primary();
            $table->string('name', 60);
            $table->unsignedInteger('monthly_limit');
        });
        Schema::table('beauty_premium_memberships', function (Blueprint $table) {
            $table->string('plan', 80)->default('premium');
        });
    }

    public function down(): void
    {
        Schema::table('beauty_premium_memberships', function (Blueprint $table) {
            $table->dropColumn('plan');
        });
        Schema::dropIfExists('beauty_plans');
    }
};
