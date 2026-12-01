<?php

namespace App\Services;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;

class BeautyCatalog
{
    public function category(string $text): ?string
    {
        $text = mb_strtolower($text);
        if (preg_match('/sunscreen|sun protection|spf|واقي|حماية.*شمس/u', $text)) return 'sunscreen';
        if (preg_match('/cleanser|cleansing|face wash|غسول|منظف|منظّف/u', $text)) return 'cleanser';
        if (preg_match('/moisturi[sz]|مرطب|مرطّب/u', $text)) return 'moisturizer';
        return null;
    }

    private function clean(string $text, int $max = 4000): string { return mb_substr(trim(strip_tags($text)), 0, $max); }

    public function select(array $rows, string $category, array $profile): array
    {
        $dry = preg_match('/dry|tight|جاف|جافة|مشدود/u', mb_strtolower($profile['skinFeel']));
        $oily = preg_match('/shiny|oily|لامع|دهن/u', mb_strtolower($profile['skinFeel']));
        $cautious = !preg_match('/rarely|نادر/u', mb_strtolower($profile['sensitivity']));
        $out = []; $seen = [];
        foreach ($rows as $p) {
            if (!is_array($p) || !is_string($p['code'] ?? null) || !preg_match('/^\d{8,14}$/D', $p['code'])) continue;
            $id = $p['code'];
            if (!is_string($p['product_name'] ?? null) || !is_string($p['brands'] ?? null)) continue;
            $name = $this->clean($p['product_name'], 250);
            $brand = $this->clean($p['brands'], 150);
            $ingredients = $this->clean(is_string($p['ingredients_text'] ?? null) ? $p['ingredients_text'] : '');
            $tags = is_array($p['categories_tags'] ?? null) ? array_filter($p['categories_tags'], 'is_string') : [];
            $text = mb_strtolower($name.' '.implode(' ', $tags));
            if (!$name || !$brand || isset($seen[$id])) continue;
            $seen[$id] = true;
            if (preg_match('/body|corps|hand|foot|feet|hair|shampoo|lip\b|tanning|spray|make.?up|after.?sun|scrub|peel|bleach|whiten|retinol|retino|benzoyl|hydroquinone|salicy|blemish|acne|acné|\bsa\b|exfoliat|glutathione/u', $text)) continue;
            if (preg_match('/retinol|retinoic|retinyl|hydroquinone|benzoyl peroxide|salicylic acid/i', $ingredients)) continue;
            if ($category === 'cleanser' && !preg_match('/cleanser|cleansing|reinig|nettoy|غسول/u', $text)) continue;
            if ($category === 'moisturizer' && (!preg_match('/moisturi|hydrat|cream|crème|creme|lotion|مرطب/u', $text) || preg_match('/spf|sunscreen|sun protection/', $text))) continue;
            if ($category === 'sunscreen' && !preg_match('/spf\s*(?:[3-9]\d|100)|(?:[3-9]\d|100)\s*spf/', $text)) continue;
            if ($cautious && (!$ingredients || preg_match('/parfum|fragrance|perfume|limonene|linalool|citral|geraniol|essential oil/i', $ingredients))) continue;
            $score = $ingredients ? 4 : 0;
            if ($dry && preg_match('/hydrat|cream|crème|gentle/u', $text)) $score += 4;
            if ($oily && preg_match('/gel|foam|light|lotion|oil.free/', $text)) $score += 4;
            if (preg_match('/face|facial|visage|gentle/', $text)) $score += 2;
            $image = $p['image_front_small_url'] ?? null;
            if (!is_string($image) || parse_url($image, PHP_URL_SCHEME) !== 'https' || parse_url($image, PHP_URL_HOST) !== 'images.openbeautyfacts.org' || !str_starts_with(parse_url($image, PHP_URL_PATH) ?? '', '/images/products/')) $image = null;
            if ($image) $score++;
            $out[] = ['score' => $score, 'product' => ['id' => $id, 'name' => $name, 'brand' => $brand, 'imageUrl' => $image, 'ingredients' => $ingredients, 'sourceUrl' => 'https://world.openbeautyfacts.org/product/'.$id]];
        }
        usort($out, fn ($a, $b) => $b['score'] <=> $a['score']);
        return array_column(array_slice($out, 0, 3), 'product');
    }

    private function search(string $category): ?array
    {
        // Fixed public query only: never send a user's profile, face, identity or concerns to this provider.
        $key = 'public-beauty-catalog:'.$category;
        if (Cache::has($key)) return Cache::get($key)['rows'];
        return Cache::lock($key.':lock', 20)->block(15, function () use ($category, $key) {
            if (Cache::has($key)) return Cache::get($key)['rows'];
            $rows = null;
            try {
                $response = Http::withHeaders(['User-Agent' => 'Lumera/1.0 (cosmetic comparison; Open Beauty Facts)'])
                    ->connectTimeout(5)->timeout(12)->get('https://world.openbeautyfacts.org/cgi/search.pl', [
                        'search_terms' => $category, 'search_simple' => 1, 'action' => 'process', 'json' => 1, 'page_size' => 40,
                        'fields' => 'code,product_name,brands,ingredients_text,image_front_small_url,categories_tags',
                    ]);
                $products = $response->json('products');
                if ($response->successful() && is_array($products) && count($products) <= 100) $rows = $products;
            } catch (\Throwable) {}
            Cache::put($key, ['rows' => $rows], $rows === null ? 60 : 21600);
            return $rows;
        });
    }

    public function groups(array $suggestions, array $profile): array
    {
        $groups = [];
        foreach (array_slice($suggestions, 0, 3) as $rec) {
            $category = $this->category($rec['category']);
            if (!$category) { $groups[] = [...$rec, 'status' => 'unsupported', 'products' => []]; continue; }
            try { $rows = $this->search($category); } catch (\Throwable) { $rows = null; }
            if ($rows === null) { $groups[] = [...$rec, 'status' => 'unavailable', 'products' => []]; continue; }
            $products = $this->select($rows, $category, $profile);
            $groups[] = [...$rec, 'status' => count($products) ? 'available' : 'empty', 'products' => $products];
        }
        return $groups;
    }
}
