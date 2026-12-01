<?php

namespace App\Http\Controllers;

use App\Services\{BeautyStore, ClerkIdentity, RoutineCatalog};
use App\Support\Contract;
use Illuminate\Http\Request;

class CatalogController extends Controller
{
    public function __invoke(Request $request, ClerkIdentity $identity, BeautyStore $store, RoutineCatalog $catalog)
    {
        $user = $identity->required($request);
        $routine = $store->latest('beauty_routines', $user);
        $profile = $store->data('beauty_profiles', $user);
        $response = !$routine || !$profile ? ['routineId' => null, 'groups' => []] : [
            'routineId' => $routine['id'], 'groups' => $catalog->groups($routine, $profile, $store->latest('skin_analyses', $user)),
        ];
        return response()->json(Contract::check('CatalogRecommendations', $response));
    }
}
