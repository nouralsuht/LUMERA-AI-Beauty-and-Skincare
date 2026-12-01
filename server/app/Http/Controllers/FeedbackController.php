<?php

namespace App\Http\Controllers;

use App\Services\ClerkIdentity;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class FeedbackController extends Controller
{
    public function adminIndex(Request $request): JsonResponse
    {
        abort_unless($request->user()->role === 'admin', 403);

        $filters = $request->validate([
            'type' => ['sometimes', 'required', 'in:bug,suggestion,review,feedback'],
            'subject' => ['sometimes', 'required', 'string', 'max:150'],
            'rating' => ['sometimes', 'required', 'integer', 'between:1,5'],
            'month' => ['sometimes', 'required', 'date_format:Y-m'],
            'search' => ['sometimes', 'required', 'string', 'max:150'],
        ]);

        $type = $filters['type'] ?? null;
        $query = DB::table('feedback_messages')
            ->when($type === 'feedback', fn ($query) => $query->whereIn('type', ['bug', 'suggestion']))
            ->when($type !== null && $type !== 'feedback', fn ($query) => $query->where('type', $type));

        if ($type === 'review' && isset($filters['month'])) {
            $start = \Illuminate\Support\Carbon::createFromFormat('!Y-m', $filters['month'], 'UTC');
            $query->where('created_at', '>=', $start)->where('created_at', '<', $start->copy()->addMonth());
        }

        if ($type === 'review') {
            $experienceAverages = (clone $query)
                ->whereBetween('rating', [1, 5])
                ->whereIn('subject', ['Overall Experience', 'Skin Analyses', 'Saved Products', 'Saved Looks'])
                ->selectRaw('subject, AVG(rating) AS average, COUNT(*) AS total')
                ->groupBy('subject')->orderByDesc('average')->orderByDesc('total')->orderBy('subject')
                ->get();
            $query->when(isset($filters['subject']), fn ($query) => $query->where('subject', $filters['subject']))
                ->when(isset($filters['rating']), fn ($query) => $query->where('rating', $filters['rating']));
        }

        if ($type === 'review' && isset($filters['search'])) {
            $pattern = '%'.strtr($filters['search'], ['!' => '!!', '%' => '!%', '_' => '!_']).'%';
            $query->where(function ($query) use ($pattern) {
                $query->whereRaw("subject LIKE ? ESCAPE '!'", [$pattern])
                    ->orWhereRaw("message LIKE ? ESCAPE '!'", [$pattern]);
            });
        }

        $perPage = in_array($type, ['feedback', 'bug', 'suggestion', 'review'], true) ? 5 : 10;
        $messages = (clone $query)->orderByDesc('id')
            ->paginate($perPage, ['id', 'type', 'subject', 'message', 'status', 'rating', 'created_at']);

        $result = $messages->toArray();
        if ($type === 'review') {
            $result['experienceAverages'] = $experienceAverages;
            $result['ratingDistribution'] = $query->whereBetween('rating', [1, 5])
                ->selectRaw('rating, COUNT(*) AS total')->groupBy('rating')->pluck('total', 'rating');
        } elseif (in_array($type, ['feedback', 'bug', 'suggestion'], true)) {
            $result['statusDistribution'] = $query->selectRaw('status, COUNT(*) AS total')
                ->groupBy('status')->pluck('total', 'status');
        }

        return response()->json($result)->header('Cache-Control', 'private, no-store');
    }

    public function adminUpdateStatus(Request $request, string $id): JsonResponse
    {
        abort_unless($request->user()->role === 'admin', 403);

        $data = $request->validate([
            'status' => ['required', 'in:new,in_progress,resolved'],
        ]);

        $message = DB::table('feedback_messages')->where('id', $id);
        $updated = $message->update(['status' => $data['status'], 'updated_at' => now()]);
        abort_if($updated === 0 && !$message->exists(), 404);

        return response()->json(['status' => $data['status']]);
    }

    public function store(Request $request, ClerkIdentity $identity): JsonResponse
    {
        $userId = $identity->required($request);

        $data = $request->validate([
            'type' => ['required', 'in:bug,suggestion,review'],
            'rating' => ['exclude_unless:type,review', 'required', 'integer', 'between:1,5'],
            'subject' => ['required', 'string', 'max:150'],
            'message' => ['required_unless:type,review', 'nullable', 'string', 'max:3000'],
        ]);

        $id = DB::table('feedback_messages')->insertGetId([
            'clerk_user_id' => $userId,
            'type' => $data['type'],
            'subject' => $data['subject'],
            'message' => $data['message'] ?? '',
            'rating' => $data['rating'] ?? null,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return response()->json(['id' => $id, 'status' => 'new'], 201);
    }
}