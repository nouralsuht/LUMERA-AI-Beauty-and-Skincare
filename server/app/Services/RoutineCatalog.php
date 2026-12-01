<?php

namespace App\Services;

class RoutineCatalog
{
    public function __construct(private BeautyCatalog $categories) {}

    public function groups(array $routine, array $profile, ?array $analysis): array
    {
        $products = json_decode(file_get_contents(resource_path('routine-products.json')), true, flags: JSON_THROW_ON_ERROR);
        $arabic = $routine['language'] === 'ar';
        $skin = $this->skinPreference($profile, $analysis);
        $suggestions = [];
        foreach ($routine['recommendations'] as $suggestion) {
            $category = $this->category($suggestion['category']);
            if ($category !== null) $suggestions[$category] = $suggestion;
        }

        $groups = [];
        foreach (['morning', 'evening'] as $period) {
            foreach ($routine[$period] as $step) {
                if ($step['fromShelf']) continue;
                $category = $this->category($step['product']) ?? $this->category($step['title']);
                if ($category === null || ($category === 'sunscreen' && $period === 'evening')) continue;

                if (!isset($groups[$category])) {
                    [$label, $description, $instructions] = $this->copy($category, $arabic);
                    $options = array_values(array_filter($products, fn ($product) => $product['category'] === $category));
                    $rank = fn ($product) => $product['skin'] === $skin ? 0 : ($product['skin'] === 'neutral' ? 1 : 2);
                    usort($options, fn ($a, $b) => $rank($a) <=> $rank($b));
                    $matches = array_filter($options, fn ($product) => in_array($product['skin'], [$skin, 'neutral'], true));
                    $choices = array_map(fn ($product) => [
                        ...array_diff_key($product, array_flip(['skin', 'category'])),
                        'description' => $description, 'instructions' => $instructions, 'ingredients' => '',
                    ], array_slice($matches, 0, 3));
                    $groups[$category] = [
                        'category' => $label,
                        'reason' => $suggestions[$category]['reason'] ?? '',
                        'shoppingTip' => $suggestions[$category]['shoppingTip'] ?? '',
                        'status' => count($choices) ? 'available' : 'empty',
                        'periods' => [],
                        'products' => $choices,
                    ];
                }
                if (!in_array($period, $groups[$category]['periods'], true)) {
                    $groups[$category]['periods'][] = $period;
                }
            }
        }

        return array_values($groups);
    }

    private function category(string $label): ?string
    {
        if (preg_match('/lip balm|lip moistur|مرطب شفاه|بلسم الشفاه|ترطيب الشفاه/iu', $label)) return 'lip';
        if (preg_match('/make.?up remover|مزيل المكياج|مزيل مكياج/iu', $label)) return 'remover';
        if (preg_match('/eye cream|eye moistur|eye contour|مرطب حول العين|كريم العين/iu', $label)) return 'eye';
        if (preg_match('/hydrat\w* serum|serum.*hydrat|سيروم مرطب|سيروم.*ترطيب/iu', $label)) return 'serum';
        if (preg_match('/gentle toner|hydrating toner|تونر لطيف|تونر مرطب/iu', $label)) return 'toner';

        return $this->categories->category($label)
            ?? (preg_match('/face wash|cleanse|غسل الوجه|تنظيف|تنظیف/iu', $label) ? 'cleanser' : null)
            ?? (preg_match('/hydrat|ترطيب/iu', $label) ? 'moisturizer' : null);
    }

    private function skinPreference(array $profile, ?array $analysis): string
    {
        if (!preg_match('/rarely|نادرا|نادرًا/iu', $profile['sensitivity'] ?? '')) return 'neutral';

        $type = ($analysis['usable'] ?? false) ? $analysis['skinType'] : '';
        foreach ([$type, $profile['skinFeel'] ?? ''] as $label) {
            if (preg_match('/combination|مختلط/iu', $label)) return 'neutral';
            if (preg_match('/dry|tight|جاف|جفاف/iu', $label)) return 'dry';
            if (preg_match('/oily|shiny|دهني|زيتي|لمعان/iu', $label)) return 'oily';
        }

        return 'neutral';
    }

    private function copy(string $category, bool $arabic): array
    {
        return $arabic ? match ($category) {
            'serum' => ['سيروم مرطب', 'سيروم لترطيب الوجه.', 'اتبعي تعليمات العبوة.'],
            'toner' => ['تونر لطيف', 'تونر ضمن خطوات تنظيف الوجه.', 'اتبعي تعليمات العبوة.'],
            'remover' => ['مزيل مكياج', 'منتج لإزالة المكياج.', 'اتبعي تعليمات العبوة.'],
            'eye' => ['مرطب حول العين', 'مرطب لمنطقة حول العين.', 'اتبعي تعليمات العبوة.'],
            'cleanser' => ['غسول الوجه', 'غسول لإزالة الأوساخ وبقايا العناية من سطح البشرة.', 'استخدميه في خطوة التنظيف واتبعي تعليمات العبوة للشطف أو المسح.'],
            'moisturizer' => ['مرطب الوجه', 'مرطب للمساعدة على ترطيب البشرة وتقليل الشعور بالشد.', 'ضعيه بعد التنظيف على الوجه حسب تعليمات العبوة.'],
            'sunscreen' => ['واقي الشمس', 'واقي شمس للوجه ضمن روتين الصباح.', 'ضعيه كآخر خطوة قبل المكياج، واتّبعي تعليمات العبوة للكمية وإعادة التطبيق.'],
            'lip' => ['بلسم الشفاه', 'بلسم لترطيب الشفاه الجافة.', 'ضعيه على الشفاه حسب تعليمات العبوة.'],
        } : match ($category) {
            'serum' => ['Hydrating serum', 'A serum for facial hydration.', 'Follow the directions on the package.'],
            'toner' => ['Gentle toner', 'A toner for a cleansing routine.', 'Follow the directions on the package.'],
            'remover' => ['Makeup remover', 'A product for removing makeup.', 'Follow the directions on the package.'],
            'eye' => ['Eye moisturizer', 'A moisturizer for the eye contour.', 'Follow the directions on the package.'],
            'cleanser' => ['Face cleanser', 'A cleanser for removing surface dirt and skincare residue.', 'Use during cleansing and follow the label for rinsing or wiping off.'],
            'moisturizer' => ['Face moisturizer', 'A moisturizer to help hydrate skin and ease the feeling of tightness.', 'Apply after cleansing, following the package directions.'],
            'sunscreen' => ['Sunscreen', 'Face sunscreen for the morning routine.', 'Apply as the last skincare step before makeup. Follow the label for amount and reapplication.'],
            'lip' => ['Lip balm', 'A balm for moisturizing dry lips.', 'Apply to the lips as directed on the package.'],
        };
    }
}
