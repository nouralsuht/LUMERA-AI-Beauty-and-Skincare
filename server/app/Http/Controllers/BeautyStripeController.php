<?php

namespace App\Http\Controllers;

use App\Services\ClerkIdentity;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;

class BeautyStripeController
{
    public static function configured(): bool
    {
        return str_starts_with((string) config('services.stripe.secret'), 'sk_test_')
            && config('services.stripe.webhook_secret')
            && config('services.stripe.premium_price')
            && config('services.stripe.plans_url');
    }

    private function stripe()
    {
        return Http::baseUrl('https://api.stripe.com/v1')->withToken(config('services.stripe.secret'))
            ->asForm()->connectTimeout(5)->timeout(12);
    }

    public function checkout(Request $request, ClerkIdentity $identity): JsonResponse
    {
        $user = $identity->required($request);
        abort_unless(self::configured(), 503, 'Stripe sandbox is not configured.');
        $url = DB::transaction(function () use ($user) {
            $rows = DB::table('beauty_stripe_subscriptions');
            $rows->insertOrIgnore(['user_id' => $user]);
            $row = $rows->where('user_id', $user)->lockForUpdate()->first();
            $price = config('services.stripe.premium_price');
            if ($row->subscription_id && !in_array($row->status, ['canceled', 'incomplete_expired'], true)) {
                abort(409, 'You already have a Stripe subscription.');
            }
            if ($row->checkout_id) {
                $previous = $this->stripe()->get('checkout/sessions/'.$row->checkout_id)->throw()->json();
                if ($previous['status'] === 'open') return $previous['url'];
                abort_if($previous['status'] === 'complete' && !$row->subscription_id, 409, 'Your subscription is being confirmed.');
            }
            $plans = config('services.stripe.plans_url');
            $payload = [
                'mode' => 'subscription',
                'allowed_payment_method_types' => ['card'],
                'line_items' => [['price' => $price, 'quantity' => 1]],
                'success_url' => $plans.'?checkout=success',
                'cancel_url' => $plans.'?checkout=cancelled',
            ];
            $key = hash('sha256', json_encode([$user, $row->checkout_id, $payload], JSON_THROW_ON_ERROR));
            $session = $this->stripe()->withHeaders(['Idempotency-Key' => $key])
                ->post('checkout/sessions', $payload)->throw()->json();
            $rows->where('user_id', $user)->update(['checkout_id' => $session['id'], 'subscription_id' => null, 'status' => null]);
            return $session['url'];
        });
        return response()->json(['url' => $url]);
    }

    public function confirm(Request $request, ClerkIdentity $identity): JsonResponse
    {
        $user = $identity->required($request);
        abort_unless(self::configured(), 503);

        $active = DB::transaction(function () use ($user) {
            $rows = DB::table('beauty_stripe_subscriptions')->where('user_id', $user);
            $row = $rows->lockForUpdate()->first();
            if (!$row?->checkout_id) return false;

            $session = $this->stripe()->get('checkout/sessions/'.$row->checkout_id)->throw()->json();
            if (($session['livemode'] ?? null) !== false || ($session['status'] ?? null) !== 'complete'
                || ($session['payment_status'] ?? null) !== 'paid' || empty($session['subscription'])) return false;

            $id = $session['subscription'];
            $subscription = $this->stripe()->get('subscriptions/'.$id)->throw()->json();
            $priceMatches = collect($subscription['items']['data'])->contains(
                fn ($item) => $item['price']['id'] === config('services.stripe.premium_price')
            );
            $status = $priceMatches ? $subscription['status'] : 'unmapped';
            $rows->update(['subscription_id' => $id, 'status' => $status]);

            return $status === 'active';
        });

        return response()->json(['active' => $active]);
    }

    public function webhook(Request $request): JsonResponse
    {
        abort_unless(self::configured(), 503);
        $body = $request->getContent();
        $signature = $request->header('Stripe-Signature', '');
        preg_match('/(?:^|,)t=(\d+)(?:,|$)/', $signature, $timestamp);
        preg_match_all('/(?:^|,)v1=([0-9a-f]{64})(?=,|$)/', $signature, $signatures);
        abort_if(!isset($timestamp[1]) || abs(time() - (int) $timestamp[1]) > 300, 400);
        $expected = hash_hmac('sha256', $timestamp[1].'.'.$body, config('services.stripe.webhook_secret'));
        abort_unless(collect($signatures[1])->contains(fn ($value) => hash_equals($expected, $value)), 400);

        $event = $request->json()->all();
        abort_unless(($event['livemode'] ?? null) === false, 400);
        $object = $event['data']['object'] ?? [];
        $type = $event['type'] ?? '';
        DB::transaction(function () use ($type, $object) {
            $rows = DB::table('beauty_stripe_subscriptions');
            if ($type === 'checkout.session.completed' && ($object['mode'] ?? null) === 'subscription') {
                $row = $rows->where('checkout_id', $object['id'])->lockForUpdate()->first();
                $id = $object['subscription'];
            } elseif (in_array($type, ['customer.subscription.updated', 'customer.subscription.deleted'], true)) {
                $id = $object['id'];
                $row = $rows->where('subscription_id', $id)->lockForUpdate()->first();
            } else {
                return;
            }
            if (!$row) return;
            $subscription = $this->stripe()->get('subscriptions/'.$id)->throw()->json();
            $priceMatches = collect($subscription['items']['data'])->contains(
                fn ($item) => $item['price']['id'] === config('services.stripe.premium_price')
            );
            $rows->where('user_id', $row->user_id)->update([
                'subscription_id' => $id,
                'status' => $priceMatches ? $subscription['status'] : 'unmapped',
            ]);
        });

        return response()->json(['received' => true]);
    }
}
