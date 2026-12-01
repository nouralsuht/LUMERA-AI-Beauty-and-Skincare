<?php

namespace App\Http\Controllers;

// Import the custom exception class used to handle application-specific errors.
use App\Support\BeautyException;

// Import JsonResponse to specify that this controller method returns a JSON response.
use Illuminate\Http\JsonResponse;

// Import Request to access information about the incoming HTTP request,
// including the authenticated user, headers, input data, and other request details.
use Illuminate\Http\Request;

// Import the DB facade to execute database queries directly using Laravel's Query Builder.
use Illuminate\Support\Facades\DB;

class AdminOverviewController
{
    /**
     * Handle the admin dashboard overview request.
     *
     * This is an Invokable Controller because it uses the __invoke() method.
     * It is designed to handle one main action: retrieving dashboard statistics.
     *
     * The Request object provides access to the currently authenticated user.
     *
     * @param Request $request The incoming HTTP request.
     * @return JsonResponse A JSON response containing dashboard statistics.
     */
    public function __invoke(Request $request): JsonResponse
    {
        // Retrieve the currently authenticated user.
        //
        // The auth:sanctum middleware must protect this route.
        // Sanctum validates the API token sent in the Authorization header
        // and identifies the user associated with that token.
        //
        // Example request header:
        // Authorization: Bearer YOUR_API_TOKEN
        //
        // The returned value is an authenticated User model.
        $user = $request->user();

        // Check whether the authenticated user's role is "admin".
        //
        // Authentication and authorization are different:
        // - Authentication: Is the user logged in with a valid token?
        // - Authorization: Does the user have permission to access this resource?
        //
        // If the user's role is not "admin", access is denied.
        if ($user->role !== 'admin') {

            // Throw a custom exception to stop the execution of this method.
            //
            // 403:
            // HTTP status code indicating Forbidden.
            // The user is authenticated but does not have the required permission.
            //
            // Message:
            // A human-readable explanation of why access was denied.
            //
            // ADMIN_REQUIRED:
            // A unique error code that the frontend can use to identify
            // this specific authorization error.
            throw new BeautyException(
                403,
                'Administrator access is required.',
                'ADMIN_REQUIRED'
            );
        }

        // Get the current date and time using the UTC timezone.
        //
        // format('Y-m') returns the year and month in YYYY-MM format.
        //
        // Example:
        // If the current date is November 27, 2026,
        // the resulting value will be "2026-11".
        //
        // This value will be used to retrieve AI usage statistics
        // for the current month only.
        $today = now('UTC')->startOfDay();
        $period = $today->format('Y-m');
        $start = $today->copy()->subDays(13);
        $counts = DB::table('skin_analyses')
            ->where('created_at', '>=', $start)
            ->where('created_at', '<', $today->copy()->addDay())
            ->selectRaw('DATE(created_at) AS day, COUNT(*) AS total')
            ->groupByRaw('DATE(created_at)')
            ->pluck('total', 'day');
        $activity = [];
        for ($day = $start; $day->lte($today); $day->addDay()) {
            $date = $day->toDateString();
            $activity[] = ['date' => $date, 'count' => (int) ($counts[$date] ?? 0)];
        }

        // Return the dashboard statistics as a JSON response.
        //
        // Each key represents a statistic that the frontend can use
        // to display information on the admin dashboard.
        return response()->json([
            'analysisActivity' => $activity,
            'planCounts' => $this->planCounts($today->toDateString()),
            'routinesCount' => DB::table('beauty_routines')->count(),
            'remindersCount' => DB::table('beauty_reminders')->count(),
            'recentActivity' => $this->recentActivity(),

            // Count the total number of records in the beauty_profiles table.
            //
            // Each record represents a beauty profile.
            // count() returns the total number of rows in this table.
            'profilesCount' => DB::table('beauty_profiles')->count(),

            // Count the total number of records in the skin_analyses table.
            //
            // This represents the total number of skin analysis records
            // stored in the database.
            'analysesCount' => DB::table('skin_analyses')->count(),

            // Count the total number of beauty products stored in the database.
            //
            // The count() method counts all rows in the beauty_products table.
            'productsCount' => DB::table('beauty_products')->count(),

            // Calculate the total number of AI actions performed during the current month.
            //
            // DB::table('beauty_usage'):
            // Access the beauty_usage database table.
            //
            // where('period', $period):
            // Retrieve only the records whose period matches the current month.
            //
            // For example, if $period = "2026-11",
            // records from October 2026 or earlier months will be excluded.
            //
            // sum('used'):
            // Add together all values in the "used" column
            // from the matching records.
            //
            // (int):
            // Convert the result into an integer to ensure the response
            // contains a whole number.
            //
            // Example:
            // If the matching records contain 10, 15, and 5,
            // the result will be 30.
            'aiActionsThisMonth' => (int) DB::table('beauty_usage')
                ->where('period', $period)
                ->sum('used'),

            // Count the total number of makeup looks stored in the makeup_looks table.
            //
            // This value can be displayed on the admin dashboard
            // to show how many makeup looks have been created or saved.
            'looksCount' => DB::table('makeup_looks')->count(),
            'feedbackCount' => DB::table('feedback_messages')->count(),
            'ratingDistribution' => DB::table('feedback_messages')
                ->where('type', 'review')
                ->whereBetween('rating', [1, 5])
                ->groupBy('rating')
                ->selectRaw('rating, COUNT(*) AS total')
                ->pluck('total', 'rating'),
        ]);
    }
    private function planCounts(string $date): array
    {
        $accountTables = ['beauty_products', 'skin_analyses', 'beauty_routines', 'beauty_reminders',
            'makeup_looks', 'beauty_usage', 'beauty_premium_memberships', 'beauty_stripe_subscriptions'];
        $accounts = DB::table('beauty_profiles')->select('user_id');
        foreach ($accountTables as $table) {
            $accounts->union(DB::table($table)->select('user_id'));
        }

        $accounts->union(DB::table('feedback_messages')->select('clerk_user_id as user_id'));

        $counts = DB::query()->fromSub($accounts, 'accounts')
            ->leftJoin('beauty_stripe_subscriptions as stripe', 'stripe.user_id', '=', 'accounts.user_id')
            ->leftJoin('beauty_premium_memberships as membership', function ($join) use ($date) {
                $join->on('membership.user_id', '=', 'accounts.user_id')
                    ->where(fn ($query) => $query->whereNull('membership.ends_on')->orWhere('membership.ends_on', '>=', $date));
            })
            ->selectRaw("CASE WHEN stripe.status = 'active' THEN 'premium' ELSE COALESCE(membership.plan, 'free') END AS plan_code, COUNT(*) AS total")
            ->groupBy('plan_code')->pluck('total', 'plan_code');

        $plans = ['free' => 'Free', 'premium' => 'Premium']
            + DB::table('beauty_plans')->orderBy('name')->pluck('name', 'code')->all();

        $result = [];
        foreach ($plans as $code => $name) {
            $result[] = ['name' => $name, 'count' => (int) ($counts[$code] ?? 0)];
        }
        return $result;
    }

    private function recentActivity(): array
    {
        $sources = [
            'beauty_profiles' => ['Skin profile updated', 'updated_at'],
            'skin_analyses' => ['Skin analysis saved', 'created_at'],
            'beauty_products' => ['Product added to shelf', 'created_at'],
            'beauty_routines' => ['Routine saved', 'created_at'],
            'makeup_looks' => ['Look saved', 'created_at'],
        ];
        $activity = null;
        foreach ($sources as $table => [$label, $date]) {
            $query = DB::table($table)->select('user_id')->selectRaw("$date AS occurred_at, ? AS action", [$label]);
            $activity = $activity ? $activity->unionAll($query) : $query;
        }

        $activity->unionAll(DB::table('feedback_messages')
            ->select('clerk_user_id as user_id', 'created_at as occurred_at')
            ->selectRaw("CASE WHEN type = 'review' THEN 'Review submitted' ELSE 'Feedback submitted' END AS action")
            ->whereNotNull('created_at'));

        return DB::query()->fromSub($activity, 'activity')->orderByDesc('occurred_at')->limit(10)
            ->get()->map(fn ($event) => [
                'reference' => AdminCustomerController::reference($event->user_id),
                'action' => $event->action,
                'occurredAt' => $event->occurred_at,
            ])->all();
    }
}