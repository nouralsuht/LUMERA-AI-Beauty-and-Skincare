<?php

namespace App\Services;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class RoutineReminderMailer
{
    public function sendDue(): int
    {
        $secret = config('beauty.clerk_secret');
        if (!$secret) return 0;

        $now = now('UTC');
        $sent = 0;
        $url = rtrim(config('beauty.public_url'), '/');
        foreach (DB::table('beauty_reminders')->lazyById(100, 'user_id') as $row) {
            $settings = json_decode($row->data, true);
            if (empty($settings['enabled']) || empty($settings['emailEnabled'])) continue;

            $local = $now->copy()->setTimezone($settings['timezone']);
            if (!in_array($local->isoWeekday(), $settings['days'] ?? range(1, 7), true)) continue;
            foreach (['Morning' => 'morningTime', 'Evening' => 'eveningTime'] as $label => $field) {
                $time = $settings[$field];
                $due = $local->copy()->setTime((int) substr($time, 0, 2), (int) substr($time, 3, 2));
                if ($local->lt($due) || $local->gte($due->copy()->addMinutes(5))) continue;

                $key = 'routine-email:'.hash('sha256', $row->user_id).':'.$local->toDateString().':'.$field;
                if (!Cache::add($key, true, now()->addDays(2))) continue;

                try {
                    $recipient = $this->verifiedRecipient($row->user_id, $secret);
                    if ($recipient === null) continue;

                    $profile = app(BeautyStore::class)->data('beauty_profiles', $row->user_id);
                    $content = $this->content($recipient['name'], $label, $time, $url, ($profile['language'] ?? 'en') === 'ar');
                    $period = $label === 'Morning' ? 'morning' : 'evening';
                    $routine = app(BeautyStore::class)->latest('beauty_routines', $row->user_id);
                    $steps = $routine[$period] ?? [];
                    usort($steps, fn ($a, $b) => ($a['order'] ?? 0) <=> ($b['order'] ?? 0));
                    $content['products'] = array_values(array_unique(array_filter(array_map(
                        fn ($step) => trim((string) ($step['product'] ?? '')),
                        $steps,
                    ))));
                    $content['productsLabel'] = $content['language'] === 'ar' ? 'منتجات روتينك' : 'Products in your routine';
                    $content['routineUrl'] .= '#'.$period;
                    Mail::send(
                        ['html' => 'emails.routine-reminder', 'text' => 'emails.routine-reminder-text'],
                        $content,
                        fn ($mail) => $mail->to($recipient['email'])->subject($content['heading'].' | LUMÉRA'),
                    );
                    $sent++;
                } catch (\Throwable $failure) {
                    Cache::forget($key);
                    Log::warning('Routine reminder delivery failed', ['exception' => $failure::class]);
                }
            }
        }

        return $sent;
    }

    private function verifiedRecipient(string $user, string $secret): ?array
    {
        $client = Http::withToken($secret)->acceptJson()->connectTimeout(5)->timeout(10);
        if (PHP_OS_FAMILY === 'Windows' && defined('CURLSSLOPT_NATIVE_CA')) {
            $client->withOptions(['curl' => [CURLOPT_SSL_OPTIONS => CURLSSLOPT_NATIVE_CA]]);
        }
        $response = $client->get('https://api.clerk.com/v1/users/'.rawurlencode($user));
        if ($response->notFound()) return null;
        $account = $response->throw()->json();
        foreach ($account['email_addresses'] ?? [] as $address) {
            if (($address['id'] ?? null) === ($account['primary_email_address_id'] ?? null)
                && ($address['verification']['status'] ?? null) === 'verified'
                && filter_var($address['email_address'] ?? '', FILTER_VALIDATE_EMAIL)) {
                $name = $account['first_name'] ?? '';
                return ['email' => $address['email_address'], 'name' => is_string($name) ? mb_substr(trim($name), 0, 80) : ''];
            }
        }

        return null;
    }

    private function content(string $name, string $label, string $time, string $url, bool $arabic): array
    {
        $morning = $label === 'Morning';

        return [
            'language' => $arabic ? 'ar' : 'en',
            'greeting' => $arabic ? ($name === '' ? 'مرحبًا!' : "مرحبًا {$name}!") : ($name === '' ? 'Hi there!' : "Hi {$name}!"),
            'heading' => $arabic
                ? ($morning ? 'حان وقت روتين الصباح' : 'حان وقت روتين المساء')
                : ($morning ? 'Time for your morning routine' : 'Time for your evening routine'),
            'intro' => $arabic
                ? ($morning ? 'ابدئي يومك بخطوات العناية التي اخترتِها.' : 'اختمي يومك بخطوات العناية التي اخترتِها.')
                : ($morning ? 'Start the day with the skincare steps you picked.' : 'Wind down with the skincare steps you picked.'),
            'timeLabel' => $arabic ? 'وقت التذكير' : 'Reminder time',
            'time' => $time,
            'button' => $arabic ? 'افتحي روتينك' : 'Open my routine',
            'manage' => $arabic ? 'إدارة تذكيرات البريد أو إيقافها' : 'Manage or turn off email reminders',
            'routineUrl' => $url.'/routine',
            'settingsUrl' => $url.'/settings',
        ];
    }
}
