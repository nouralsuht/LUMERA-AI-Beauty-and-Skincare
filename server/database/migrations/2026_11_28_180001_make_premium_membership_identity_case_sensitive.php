<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('beauty_premium_memberships', fn (Blueprint $table) => $table->string('user_id')->collation('utf8mb4_bin')->change());
    }

    public function down(): void
    {
        throw new RuntimeException('Weakening identity comparisons is not supported.');
    }
};
