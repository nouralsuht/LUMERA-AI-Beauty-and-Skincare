<?php

namespace App\Services;

use App\Support\BeautyException;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

class BeautyAllowance
{
    private const DEFAULT_LIMIT = 5;
    public const LIMIT_SETTING = 'monthly_ai_limit';
    public const PREMIUM_LIMIT_SETTING = 'premium_monthly_ai_limit';
    private const LOCK_SECONDS = 120;

    public function limit(): int
    {
        return (int) (DB::table('beauty_settings')->where('key', self::LIMIT_SETTING)->value('value') ?? self::DEFAULT_LIMIT);
    }

    public function premiumLimit(): int
    {
        return (int) (DB::table('beauty_settings')->where('key', self::PREMIUM_LIMIT_SETTING)->value('value') ?? 25);
    }

    public function customPlans(): array
    {
        return DB::table('beauty_plans')->orderBy('monthly_limit')->orderBy('name')->get()->map(fn ($plan) => [
            'code' => $plan->code,
            'name' => $plan->name,
            'monthlyLimit' => (int) $plan->monthly_limit,
        ])->all();
    }

    private function activePlan(?string $user): string
    {
        if ($user !== null && DB::table('beauty_stripe_subscriptions')->where(['user_id' => $user, 'status' => 'active'])->exists()) {
            return 'premium';
        }

        return $user === null ? 'free' : (DB::table('beauty_premium_memberships')
            ->where('user_id', $user)
            ->where(fn ($query) => $query->whereNull('ends_on')->orWhere('ends_on', '>=', now('UTC')->toDateString()))
            ->value('plan') ?? 'free');
    }

    private function planLimit(string $plan): int
    {
        return match ($plan) {
            'free' => $this->limit(),
            'premium' => $this->premiumLimit(),
            default => (int) (DB::table('beauty_plans')->where('code', $plan)->value('monthly_limit') ?? $this->limit()),
        };
    }

    public function summary(?string $user): array
    {
        $period = now('UTC')->format('Y-m');
        $used = $user ? (int) (DB::table('beauty_usage')->where(['user_id' => $user, 'period' => $period])->value('used') ?? 0) : 0;
        $plan = $this->activePlan($user);
        $freeLimit = $this->limit();
        $premiumLimit = $this->premiumLimit();
        $limit = $this->planLimit($plan);
        return ['plan' => $plan, 'customPlans' => $this->customPlans(), 'freeAiLimit' => $freeLimit, 'premiumAiLimit' => $premiumLimit, 'aiUsed' => $used, 'aiLimit' => $limit, 'aiRemaining' => max(0, $limit - $used), 'resetAt' => now('UTC')->startOfMonth()->addMonth()->toISOString()];
    }

    public function run(string $user, callable $task): mixed
    {
        // The upstream HTTP budget must fit within the PHP request and lock budgets.
        set_time_limit(105);
        $lock = Cache::lock('beauty-ai:'.hash('sha256', $user), self::LOCK_SECONDS);
        if (!$lock->get()) throw new BeautyException(429, 'An AI request is already running. Please wait.', 'AI_BUSY');
        $period = now('UTC')->format('Y-m');
        $where = ['user_id' => $user, 'period' => $period];
        $reserved = false;
        try {
            DB::transaction(function () use ($where, $user, &$reserved) {
                DB::table('beauty_usage')->insertOrIgnore([...$where, 'used' => 0]);
                $row = DB::table('beauty_usage')->where($where)->lockForUpdate()->first();
                $limit = $this->planLimit($this->activePlan($user));
                if ($row->used >= $limit) throw new BeautyException(429, 'You have used this month\'s AI allowance.', 'AI_LIMIT_REACHED');
                DB::table('beauty_usage')->where($where)->increment('used');
                $reserved = true;
            });
            return $task();
        } catch (\Throwable $e) {
            if ($reserved) DB::table('beauty_usage')->where($where)->where('used', '>', 0)->decrement('used');
            throw $e;
        } finally {
            $lock->release();
        }
    }
}
