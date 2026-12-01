<?php

namespace Tests\Feature;

use App\Services\{BeautyAllowance, BeautyCatalog, ClerkIdentity};
use App\Support\{BeautyException, Contract};
use Firebase\JWT\JWT;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Request as ClientRequest;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class BeautyMigrationTest extends TestCase
{
    use RefreshDatabase;
    private ?ClerkIdentity $testIdentity = null;

    private function user(string $id = 'user_first'): static
    {
        if ($this->testIdentity === null) {
            $this->testIdentity = new class($id) extends ClerkIdentity {
                public function __construct(public string $id) {}
                public function current(Request $request): ?string { return $this->id; }
            };
            $this->app->instance(ClerkIdentity::class, $this->testIdentity);
        } else $this->testIdentity->id = $id;
        return $this;
    }

    private function profileData(array $patch = []): array
    {
        return [...[
            'skinFeel' => 'مشدودة أو جافة', 'sensitivity' => 'تتحسس بسهولة', 'concerns' => ['جفاف'],
            'currentCare' => 'غسول فقط', 'lifestyle' => 'داخل المنزل', 'safety' => 'none', 'language' => 'ar', 'budget' => '', 'country' => '',
        ], ...$patch];
    }

    private function sharedCatalogFixtures(): array
    {
        return json_decode(
            file_get_contents(base_path('tests/Fixtures/beauty-catalog.fixtures.json')),
            true,
            512,
            JSON_THROW_ON_ERROR,
        );
    }

    private function sharedCatalogRows(array $fixtures, array $testCase): array
    {
        return array_map(fn ($name) => $fixtures['products'][$name], $testCase['rows']);
    }

    private function sharedCatalogExpectedProducts(array $testCase, string $profile): array
    {
        return $testCase['expectedByProfile'][$profile] ?? $testCase['expected'] ?? [];
    }

    private function sharedCatalogExpectedGroup(array $fixtures, array $testCase): array
    {
        $products = [];
        if (isset($testCase['productCase'])) {
            $productCase = collect($fixtures['selectionCases'])->firstWhere('name', $testCase['productCase']);
            $products = $this->sharedCatalogExpectedProducts($productCase, $testCase['profile']);
        }

        return [[...$testCase['suggestion'], 'status' => $testCase['expectedStatus'], 'products' => $products]];
    }

    private function productData(): array
    {
        return ['name' => 'Gentle Cleanser', 'brand' => 'Test', 'category' => 'cleanser', 'ingredients' => 'Aqua, Glycerin', 'instructions' => '', 'confirmed' => true];
    }

    public function test_guest_contracts_and_write_protection(): void
    {
        $this->getJson('/api/healthz')->assertOk()->assertJson(['status' => 'ok']);
        $this->getJson('/api/beauty/summary')->assertOk()->assertJson(['signedIn' => false, 'aiLimit' => 5, 'aiRemaining' => 5, 'billingAvailable' => false]);
        foreach (['products', 'looks', 'analyses'] as $path) $this->getJson('/api/beauty/'.$path)->assertExactJson([]);
        $this->getJson('/api/beauty/routine')->assertContent('null');
        $this->postJson('/api/beauty/products', $this->productData())->assertUnauthorized();
        $this->getJson('/api/beauty/recommendations')->assertUnauthorized();
    }

    public function test_product_crud_persists_and_isolates_owners(): void
    {
        $id = $this->user()->postJson('/api/beauty/products', $this->productData())->assertCreated()->json('id');
        $this->getJson('/api/beauty/products')->assertJsonPath('0.name', 'Gentle Cleanser');
        $changed = [...$this->productData(), 'name' => 'Changed'];
        $this->putJson('/api/beauty/products/'.$id, $changed)->assertOk()->assertJsonPath('name', 'Changed');
        $this->user('user_First')->getJson('/api/beauty/products')->assertExactJson([]);
        $this->user('user_second')->getJson('/api/beauty/products')->assertExactJson([]);
        $this->putJson('/api/beauty/products/'.$id, $changed)->assertNotFound();
        $this->deleteJson('/api/beauty/products/'.$id)->assertNotFound();
        $this->user()->deleteJson('/api/beauty/products/'.$id)->assertNoContent();
        $this->getJson('/api/beauty/products')->assertExactJson([]);
    }

    public function test_profile_reminders_and_look_intensities_round_trip(): void
    {
        $this->user()->putJson('/api/beauty/profile', $this->profileData())->assertOk()->assertJsonPath('language', 'ar');
        $this->getJson('/api/beauty/summary')->assertJsonPath('profile.skinFeel', 'مشدودة أو جافة');
        $reminders = ['enabled' => true, 'morningTime' => '08:15', 'eveningTime' => '21:30', 'waterEnabled' => true, 'waterInterval' => 120, 'timezone' => 'Asia/Amman'];
        $this->putJson('/api/beauty/reminders', $reminders)->assertOk();
        $this->getJson('/api/beauty/reminders')->assertExactJson($reminders);
        $look = ['name' => 'Arabic إطلالة', 'lipColor' => '#aa4455', 'blushColor' => '#cc7788', 'eyeColor' => '#998877', 'intensity' => 0.65, 'lipEnabled' => true, 'blushEnabled' => true, 'eyeEnabled' => true,
            'lipIntensity' => 0, 'foundationIntensity' => 0.9, 'lashesIntensity' => 0.2, 'browsIntensity' => 0.7, 'foundationCoverage' => 'full', 'browsEnabled' => true, 'eyelinerStyle' => 'winged', 'lashesStyle' => 'wispy'];
        $id = $this->postJson('/api/beauty/looks', $look)->assertCreated()->json('id');
        $this->getJson('/api/beauty/looks')->assertJsonPath('0.lipIntensity', 0)->assertJsonPath('0.foundationIntensity', 0.9)->assertJsonPath('0.lashesStyle', 'wispy');
        $this->user('user_second')->deleteJson('/api/beauty/looks/'.$id)->assertNotFound();
        $this->user()->deleteJson('/api/beauty/looks/'.$id)->assertNoContent();
    }

    public function test_schema_and_security_reject_invalid_input_and_strip_nested_unknown_data(): void
    {
        $this->user()->postJson('/api/beauty/products', [...$this->productData(), 'confirmed' => false])->assertBadRequest();
        $this->putJson('/api/beauty/profile', $this->profileData(['language' => 'invalid']))->assertBadRequest();
        $this->withHeader('Origin', 'https://evil.example')->postJson('/api/beauty/products', $this->productData())->assertForbidden();
        $clean = Contract::input('SkinPhotoInput', ['image' => 'data', 'consent' => false, 'profile' => [...$this->profileData(), 'hiddenPhoto' => 'not stored']]);
        $this->assertArrayNotHasKey('hiddenPhoto', $clean['profile']);
    }

    public function test_failed_ai_refunds_and_data_deletion_does_not_reset_allowance(): void
    {
        $this->user()->putJson('/api/beauty/profile', $this->profileData())->assertOk();
        Http::fake(['*/chat/completions' => Http::response(['error' => 'unavailable'], 503)]);
        $this->postJson('/api/beauty/routine', ['language' => 'ar', 'consent' => true])->assertStatus(502);
        $this->getJson('/api/beauty/summary')->assertJsonPath('aiUsed', 0);
        DB::table('beauty_usage')->where('user_id', 'user_first')->update(['used' => 5]);
        $this->postJson('/api/beauty/routine', ['language' => 'ar', 'consent' => true])->assertStatus(429)->assertJsonPath('code', 'AI_LIMIT_REACHED');
        $this->deleteJson('/api/beauty/data')->assertNoContent();
        $this->getJson('/api/beauty/summary')->assertJsonPath('profile', null)->assertJsonPath('aiUsed', 5);
    }

    public function test_ai_routine_output_is_saved_and_product_changes_invalidate_it(): void
    {
        $this->user()->putJson('/api/beauty/profile', $this->profileData())->assertOk();
        $out = ['title' => 'روتيني', 'morning' => [['order' => 1, 'title' => 'تنظيف', 'product' => 'غسول', 'instructions' => 'حسب الملصق', 'frequency' => 'يوميًا', 'fromShelf' => false]], 'evening' => [], 'warnings' => ['اختبار حساسية'], 'recommendations' => [['category' => 'مرطب', 'reason' => 'الجفاف', 'shoppingTip' => 'قارني الملصق']]];
        Http::fake(['*/chat/completions' => Http::response(['choices' => [['message' => ['content' => json_encode($out)]]]])]);
        $this->postJson('/api/beauty/routine', ['language' => 'ar', 'consent' => true])->assertCreated()->assertJsonPath('title', 'روتيني');
        $this->getJson('/api/beauty/routine')->assertJsonPath('recommendations.0.category', 'مرطب');
        $this->getJson('/api/beauty/summary')->assertJsonPath('aiUsed', 1);
        $this->postJson('/api/beauty/products', $this->productData())->assertCreated();
        $this->getJson('/api/beauty/routine')->assertContent('null');
    }

    public function test_invalid_image_and_missing_consent_never_spend_quota(): void
    {
        $this->user()->postJson('/api/beauty/analyses', ['image' => 'not an image', 'consent' => true, 'profile' => $this->profileData()])->assertBadRequest()->assertJsonPath('code', 'INVALID_IMAGE');
        $this->postJson('/api/beauty/products/read', ['image' => 'not an image', 'consent' => false, 'language' => 'ar'])->assertBadRequest()->assertJsonPath('code', 'CONSENT_REQUIRED');
        $this->getJson('/api/beauty/summary')->assertJsonPath('aiUsed', 0);
    }

    public function test_skin_and_product_label_outputs_preserve_contracts_without_storing_photos(): void
    {
        $image = 'data:image/png;base64,'.base64_encode("\x89PNG\r\n\x1a\n".str_repeat('x', 100));
        $skin = ['usable' => true, 'summary' => 'Visible cosmetic texture', 'skinType' => 'Tentatively dry', 'observations' => [], 'suggestions' => ['Gentle care'], 'limitations' => 'Lighting varies', 'seekProfessional' => 'Ask a professional for persistent concerns'];
        $label = [...$this->productData(), 'confirmed' => false, 'readable' => true, 'note' => 'Verify the label'];
        Http::fake(['*/chat/completions' => Http::sequence()
            ->push(['choices' => [['message' => ['content' => json_encode($skin)]]]])
            ->push(['choices' => [['message' => ['content' => json_encode($label)]]]])
            ->push(['choices' => [['message' => ['content' => json_encode([...$label, 'readable' => false])]]]])]);
        $this->user()->postJson('/api/beauty/analyses', ['image' => $image, 'consent' => true, 'profile' => $this->profileData()])
            ->assertCreated()->assertJsonPath('language', 'ar');
        $this->getJson('/api/beauty/analyses')->assertJsonPath('0.summary', $skin['summary']);
        $this->postJson('/api/beauty/products/read', ['image' => $image, 'backImage' => $image, 'consent' => true, 'language' => 'en'])
            ->assertOk()->assertJsonPath('confirmed', false)->assertJsonPath('instructions', '');
        $this->postJson('/api/beauty/products/read', ['image' => $image, 'consent' => true, 'language' => 'en'])
            ->assertStatus(422)->assertJsonPath('code', 'RETAKE_LABEL');
        $this->getJson('/api/beauty/summary')->assertJsonPath('aiUsed', 2);
        $this->assertStringNotContainsString('data:image', DB::table('skin_analyses')->value('data'));
        $this->assertStringNotContainsString('data:image', DB::table('beauty_profiles')->value('data'));
    }

    public function test_signed_session_cookie_with_official_sdk_and_rejection_of_wrong_origin_expired_and_forged_tokens(): void
    {
        $key = openssl_pkey_new(['private_key_bits' => 2048, 'private_key_type' => OPENSSL_KEYTYPE_RSA]);
        openssl_pkey_export($key, $private);
        $public = openssl_pkey_get_details($key)['key'];
        config(['beauty.clerk_jwt_key' => $public]);
        $payload = ['sub' => 'user_signed', 'sid' => 'sess_test', 'iss' => 'https://test.clerk.accounts.dev', 'azp' => 'http://localhost', 'iat' => time(), 'nbf' => time() - 1, 'exp' => time() + 300, 'v' => 2];
        $token = JWT::encode($payload, $private, 'RS256', 'test');
        $this->withCredentials()->withUnencryptedCookie('__session', $token)->getJson('/api/beauty/summary')->assertOk()->assertJsonPath('signedIn', true);
        foreach ([['azp' => 'https://evil.example'], ['exp' => time() - 60]] as $patch) {
            $bad = JWT::encode([...$payload, ...$patch], $private, 'RS256', 'test');
            $this->withUnencryptedCookie('__session', $bad)->getJson('/api/beauty/summary')->assertUnauthorized();
        }
        $this->withUnencryptedCookie('__session', $token.'tampered')->getJson('/api/beauty/summary')->assertUnauthorized();
    }

    public function test_catalog_category_mapping_matches_shared_fixtures(): void
    {
        $fixtures = $this->sharedCatalogFixtures();
        $catalog = new BeautyCatalog;
        foreach ($fixtures['categoryCases'] as $case) {
            $this->assertSame($case['expected'], $catalog->category($case['input']), $case['name']);
        }
    }

    public function test_catalog_selection_matches_all_shared_expected_outputs(): void
    {
        $fixtures = $this->sharedCatalogFixtures();
        $catalog = new BeautyCatalog;
        foreach ($fixtures['selectionCases'] as $case) {
            $profiles = array_keys($case['expectedByProfile'] ?? [$case['profile'] => $case['expected']]);
            $rows = $this->sharedCatalogRows($fixtures, $case);
            foreach ($profiles as $profile) {
                $this->assertSame(
                    $this->sharedCatalogExpectedProducts($case, $profile),
                    $catalog->select($rows, $case['category'], $fixtures['profiles'][$profile]),
                    $case['name'].' / '.$profile,
                );
            }
        }
    }

    public function test_catalog_groups_match_shared_fixtures_with_external_requests_mocked(): void
    {
        $fixtures = $this->sharedCatalogFixtures();
        $catalog = new BeautyCatalog;
        config(['cache.default' => 'array']);
        $responses = [];
        Http::fake([
            'world.openbeautyfacts.org/*' => function (ClientRequest $request) use (&$responses) {
                $this->assertNotEmpty($responses, 'Unexpected catalog request');
                [$expectedCategory, $response] = array_shift($responses);
                $query = [];
                parse_str(parse_url($request->url(), PHP_URL_QUERY) ?: '', $query);
                $this->assertSame($expectedCategory, $query['search_terms'] ?? null);

                return $response;
            },
        ]);
        $sentCount = Http::recorded()->count();

        foreach ($fixtures['recommendationCases'] as $case) {
            Cache::store('array')->flush();
            $rows = isset($case['productCase'])
                ? $this->sharedCatalogRows(
                    $fixtures,
                    collect($fixtures['selectionCases'])->firstWhere('name', $case['productCase']),
                )
                : [];
            $status = $case['providerStatus'] ?? 200;
            $before = Http::recorded()->count();
            if ($case['providerStatus'] !== null) {
                $responses[] = [
                    $case['providerSearchCategory'],
                    Http::response(
                    $status === 503 ? ['error' => 'busy'] : ['products' => $rows],
                    $status,
                    ),
                ];
            }

            $this->assertSame(
                $this->sharedCatalogExpectedGroup($fixtures, $case),
                $catalog->groups([$case['suggestion']], $fixtures['profiles'][$case['profile']]),
                $case['name'],
            );

            $sentCount += $case['providerStatus'] === null ? 0 : 1;
            $this->assertSame($sentCount, Http::recorded()->count(), $case['name']);
            $this->assertSame($before + ($case['providerStatus'] === null ? 0 : 1), Http::recorded()->count(), $case['name']);
        }

        $this->assertSame([], $responses, 'All mocked catalog responses should be consumed');
    }
}
