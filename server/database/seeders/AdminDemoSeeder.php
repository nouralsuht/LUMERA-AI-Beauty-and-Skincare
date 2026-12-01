<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class AdminDemoSeeder extends Seeder
{
    public function run(): void
    {
        if (!app()->environment('local', 'testing')) {
            throw new \RuntimeException('Admin demo data is intended for local and test databases.');
        }

        DB::transaction(function () {
            $marker = DB::table('legacy_imports')->insertOrIgnore([
                'source' => 'local-admin-demo-v1',
                'counts' => json_encode(['profiles' => 30, 'feedback' => 24, 'reviews' => 48]),
            ]);
            if ($marker === 0) {
                $this->command?->info('Admin demo data is already seeded.');
                return;
            }

            $countries = ['Jordan', 'Jordan', 'Jordan', 'Saudi Arabia', 'Egypt', 'United Arab Emirates'];
            $experiences = ['Overall Experience', 'Skin Analyses', 'Saved Products', 'Saved Looks'];
            $statuses = ['new', 'in_progress', 'resolved'];
            $today = now('UTC');
            for ($i = 0; $i < 30; $i++) {
                $user = 'demo_admin_customer_'.($i + 1);
                $date = $today->copy()->subDays($i % 14);
                DB::table('beauty_profiles')->insert([
                    'user_id' => $user,
                    'updated_at' => $date,
                    'data' => json_encode([
                        'skinFeel' => 'Dry', 'concerns' => [], 'sensitivity' => 'Rarely reacts',
                        'currentCare' => '', 'lifestyle' => '', 'safety' => 'none',
                        'language' => 'en', 'budget' => '', 'country' => $countries[$i % count($countries)],
                    ], JSON_THROW_ON_ERROR),
                ]);
                DB::table('skin_analyses')->insert([
                    'user_id' => $user,
                    'created_at' => $date,
                    'data' => json_encode([
                        'usable' => true, 'summary' => 'Demo analysis for dashboard preview.',
                        'skinType' => 'Dry', 'observations' => [], 'suggestions' => [],
                        'limitations' => 'Synthetic data.', 'seekProfessional' => '', 'language' => 'en',
                    ], JSON_THROW_ON_ERROR),
                ]);

                if ($i >= 12) {
                    continue;
                }

                $feedback = [
                    ['type' => 'bug', 'subject' => 'Demo: '.['Photo upload', 'Routine preview', 'Saved looks'][$i % 3],
                        'message' => 'Example report for testing the feedback workflow and status updates.'],
                    ['type' => 'suggestion', 'subject' => 'Demo: '.['Routine reminders', 'Product filters', 'Makeup presets'][$i % 3],
                        'message' => 'Example suggestion for improving the customer experience.'],
                ];
                foreach ($experiences as $index => $experience) {
                    $feedback[] = ['type' => 'review', 'subject' => $experience,
                        'rating' => [5, 4, 5, 3, 4, 2, 5, 1][($i + $index) % 8],
                        'message' => 'Demo review for '.$experience.'.'];
                }
                foreach ($feedback as $entry) {
                    DB::table('feedback_messages')->insert([
                        ...$entry, 'clerk_user_id' => $user, 'status' => $statuses[$i % 3],
                        'created_at' => $date, 'updated_at' => $date,
                    ]);
                }
            }
        });
    }
}
