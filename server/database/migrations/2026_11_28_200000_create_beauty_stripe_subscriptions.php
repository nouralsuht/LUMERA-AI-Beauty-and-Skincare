<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('beauty_stripe_subscriptions', function (Blueprint $table) {
            $table->string('user_id')->collation('utf8mb4_bin')->primary();
            $table->string('checkout_id')->nullable();
            $table->string('subscription_id')->nullable()->unique();
            $table->string('status')->nullable();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('beauty_stripe_subscriptions');
    }
};
