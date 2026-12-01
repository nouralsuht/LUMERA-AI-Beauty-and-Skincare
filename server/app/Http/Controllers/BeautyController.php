<?php

namespace App\Http\Controllers;

use App\Services\{BeautyAi, BeautyAllowance, BeautyStore, ClerkIdentity};
use App\Support\{BeautyException, Contract};
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class BeautyController extends Controller
{
    public function __construct(private BeautyStore $store, private ClerkIdentity $identity, private BeautyAllowance $allowance, private BeautyAi $ai) {}

    public function summary(Request $r)
    {
        $user = $this->identity->current($r);
        $count = fn ($table) => $user ? DB::table($table)->where('user_id', $user)->count() : 0;
        return response()->json([
            'signedIn' => $user !== null, ...$this->allowance->summary($user), 'billingAvailable' => BeautyStripeController::configured(),
            'analysesCount' => $count('skin_analyses'), 'productsCount' => $count('beauty_products'), 'looksCount' => $count('makeup_looks'),
            'profile' => $this->store->data('beauty_profiles', $user),
            'latestAnalysis' => $this->store->latest('skin_analyses', $user),
            'routine' => $this->store->latest('beauty_routines', $user),
        ]);
    }

    private function profileComplete(array $p): void
    {
        foreach (['skinFeel', 'sensitivity', 'currentCare', 'lifestyle'] as $field) {
            if (!trim($p[$field] ?? '')) throw new BeautyException(400, 'Please answer all five skin questions.', 'PROFILE_REQUIRED');
        }
        if (empty($p['concerns'])) throw new BeautyException(400, 'Please answer all five skin questions.', 'PROFILE_REQUIRED');
    }

    private function upsertProfile(string $user, array $p): void
    {
        DB::table('beauty_profiles')->updateOrInsert(['user_id' => $user], ['data' => json_encode($p), 'updated_at' => now()]);
    }

    private function input(Request $r, string $schema): array
    {
        return Contract::input($schema, $r->json()->all());
    }

    public function profile(Request $r)
    {
        $user = $this->identity->required($r);
        $p = $this->input($r, 'BeautyProfile');
        $this->upsertProfile($user, $p);
        return response()->json($p);
    }

    public function analyses(Request $r) { return response()->json($this->store->list('skin_analyses', $this->identity->current($r), 100)); }
    public function products(Request $r) { return response()->json($this->store->list('beauty_products', $this->identity->current($r), 200)); }
    public function routine(Request $r) {
        $routine = $this->store->latest('beauty_routines', $this->identity->current($r));
        return $routine === null ? response('null', 200, ['Content-Type' => 'application/json']) : response()->json($routine);
    }
    public function looks(Request $r) {
        $rows = $this->store->list('makeup_looks', $this->identity->current($r), 100);
        // Retain legacy absent intensity fields: the React normalizer inherits the old global intensity.
        return response()->json(array_map(fn ($row) => [...Contract::input('LookInput', $row), 'id' => $row['id'], 'createdAt' => $row['createdAt']], $rows));
    }

    private function consent(array $input): void
    {
        if (!$input['consent']) throw new BeautyException(400, 'Please consent before sending this information to AI.', 'CONSENT_REQUIRED');
    }

    public function analysisPhoto(Request $r, string $id)
    {
        $user = $this->identity->required($r);
        $analysis = DB::table('skin_analyses')
            ->leftJoin('skin_analysis_photos', 'skin_analysis_photos.analysis_id', '=', 'skin_analyses.id')
            ->where('skin_analyses.id', $id)
            ->where('skin_analyses.user_id', $user)
            ->first(['skin_analysis_photos.image']);

        abort_if($analysis === null, 404);

        return response()->json(['image' => $analysis->image], 200, ['Cache-Control' => 'private, no-store']);
    }

    public function analyze(Request $r)
    {
        $user = $this->identity->required($r);
        $input = $this->input($r, 'SkinPhotoInput');
        $this->consent($input);
        $this->profileComplete($input['profile']);
        $image = $this->ai->image($input['image']);
        $result = $this->allowance->run($user, function () use ($user, $input, $image) {
            $out = $this->ai->observe($image, $input['profile']);
            if (!$out['usable']) throw new BeautyException(422, $out['summary'], 'RETAKE_PHOTO');
            return DB::transaction(function () use ($user, $input, $out, $image) {
                $this->upsertProfile($user, $input['profile']);
                $row = $this->store->insert('skin_analyses', $user, [...$out, 'language' => $input['profile']['language']]);
                DB::table('skin_analysis_photos')->insert(['analysis_id' => $row['id'], 'image' => $image]);
                return $row;
            });
        });
        return response()->json($result, 201);
    }

    public function readProduct(Request $r)
    {
        $user = $this->identity->required($r);
        $input = $this->input($r, 'ProductPhotoInput');
        $this->consent($input);
        $images = [$this->ai->image($input['image'])];
        if (!empty($input['backImage'])) $images[] = $this->ai->image($input['backImage']);
        $out = $this->allowance->run($user, function () use ($images, $input) {
            $out = $this->ai->readLabel($images, $input['language']);
            if (!$out['readable']) throw new BeautyException(422, $out['note'], 'RETAKE_LABEL');
            return $out;
        });
        return response()->json($out);
    }

    public function saveProduct(Request $r, ?string $id = null)
    {
        $user = $this->identity->required($r);
        $input = $this->input($r, 'ProductInput');
        if (!$input['confirmed'] || !trim($input['name'])) throw new BeautyException(400, 'Confirm the exact product details before saving.', 'CONFIRM_PRODUCT');
        $row = DB::transaction(function () use ($user, $input, $id) {
            if ($id !== null) {
                $old = DB::table('beauty_products')->where(['id' => $id, 'user_id' => $user])->lockForUpdate()->first();
                if (!$old) throw new BeautyException(404, 'Product not found.');
                DB::table('beauty_products')->where(['id' => $id, 'user_id' => $user])->update(['data' => json_encode($input)]);
                $old->data = json_encode($input);
                $row = $this->store->row($old);
            } else $row = $this->store->insert('beauty_products', $user, $input);
            return $row;
        });
        return response()->json($row, $id === null ? 201 : 200);
    }

    public function generateRoutine(Request $r)
    {
        $user = $this->identity->required($r);
        $input = $this->input($r, 'RoutineInput');
        $this->consent($input);
        $profile = $this->store->data('beauty_profiles', $user);
        if (!$profile) throw new BeautyException(400, 'Complete your skin profile first.', 'PROFILE_REQUIRED');
        $this->profileComplete($profile);
        $products = array_values(array_filter($this->store->list('beauty_products', $user, 50), fn ($p) => $p['confirmed'] === true));
        $analysis = $this->store->latest('skin_analyses', $user);
        $row = $this->allowance->run($user, function () use ($user, $input, $profile, $products, $analysis) {
            $out = $this->ai->routine($profile, $products, $analysis, $input['language']);
            return DB::transaction(function () use ($user, $out, $input) {
                $this->store->forgetRoutine($user);
                return $this->store->insert('beauty_routines', $user, [...$out, 'language' => $input['language']]);
            });
        });
        return response()->json($row, 201);
    }

    public function reminders(Request $r)
    {
        return response()->json($this->store->data('beauty_reminders', $this->identity->current($r)) ?? [
            'enabled' => false, 'morningTime' => '08:00', 'eveningTime' => '21:00',
            'waterEnabled' => false, 'waterInterval' => 120, 'timezone' => 'Asia/Amman',
        ]);
    }

    public function saveReminders(Request $r)
    {
        $user = $this->identity->required($r);
        $input = $this->input($r, 'ReminderSettings');
        if (!in_array($input['timezone'], timezone_identifiers_list())) throw new BeautyException(400, 'Please select a valid time zone.');
        DB::table('beauty_reminders')->updateOrInsert(['user_id' => $user], ['data' => json_encode($input)]);
        return response()->json($input);
    }

    public function updateLook(Request $r, string $id)
    {
        $user = $this->identity->required($r);
        $data = json_encode($this->input($r, 'LookInput'), JSON_THROW_ON_ERROR);
        $row = DB::transaction(function () use ($user, $id, $data) {
            $query = DB::table('makeup_looks')->where(['id' => $id, 'user_id' => $user]);
            $look = $query->lockForUpdate()->first();
            if (!$look) throw new BeautyException(404, 'Look not found.');

            $query->update(['data' => $data]);
            $look->data = $data;
            return $this->store->row($look);
        });

        return response()->json($row);
    }

    public function saveLook(Request $r)
    {
        $user = $this->identity->required($r);
        return response()->json($this->store->insert('makeup_looks', $user, $this->input($r, 'LookInput')), 201);
    }

    public function deleteRecord(Request $r, string $id)
    {
        $user = $this->identity->required($r);
        $table = match ($r->route()->getName()) {
            'beauty.delete.product' => 'beauty_products',
            'beauty.delete.analysis' => 'skin_analyses',
            'beauty.delete.look' => 'makeup_looks',
        };
        DB::transaction(function () use ($user, $table, $id) {
            $deleted = DB::table($table)->where(['id' => $id, 'user_id' => $user])->delete();
            if (!$deleted) throw new BeautyException(404, 'Record not found.');
        });
        return response()->noContent();
    }

    public function clearData(Request $r)
    {
        $user = $this->identity->required($r);
        DB::transaction(function () use ($user) {
            foreach (['beauty_profiles', 'beauty_products', 'skin_analyses', 'beauty_routines', 'beauty_reminders', 'makeup_looks', 'beauty_premium_memberships'] as $table) {
                DB::table($table)->where('user_id', $user)->delete();
            }
        });
        // Identity and quota are deliberately retained.
        return response()->noContent();
    }
}
