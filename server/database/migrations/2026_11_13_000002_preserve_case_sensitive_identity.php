<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        // Clerk IDs are opaque and case-sensitive; MySQL's default text collation is not.
        foreach (['beauty_profiles', 'beauty_products', 'skin_analyses', 'beauty_routines', 'beauty_reminders', 'makeup_looks', 'beauty_usage'] as $name) {
            Schema::table($name, fn (Blueprint $table) => $table->string('user_id')->collation('utf8mb4_bin')->change());
        }
    }

    public function down(): void
    {
        throw new RuntimeException('Weakening identity comparisons is not supported.');
    }
};
