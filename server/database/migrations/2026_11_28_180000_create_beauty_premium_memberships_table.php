<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('beauty_premium_memberships', function (Blueprint $table) {
            $table->string('user_id')->primary();
            $table->date('ends_on')->nullable();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('beauty_premium_memberships');
    }
};
