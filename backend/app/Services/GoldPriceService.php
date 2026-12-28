<?php

namespace App\Services;

use App\Modules\GoldShop\Models\GoldProduct;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

/**
 * Fetches the latest per-gram 24k and 18k gold prices (in rial) from the
 * market API and keeps the last successful result as a fallback.
 */
class GoldPriceService
{
    private const CACHE_KEY = 'gold_prices.latest.v2';

    private const LAST_KNOWN_KEY = 'gold_prices.last_known.v2';

    private const CACHE_MINUTES = 10;

    /**
     * @return array{gold_24: int, gold_18: int, coin: int|null, updated_at: string|null}|null
     */
    public function latest(): ?array
    {
        $cached = Cache::get(self::CACHE_KEY);
        if (is_array($cached) && isset($cached['gold_24'], $cached['gold_18'])) {
            return $cached;
        }

        $url = (string) config('services.tgju.url', 'https://call1.tgju.org/ajax.json');

        try {
            $response = Http::timeout(8)
                ->acceptJson()
                ->withOptions(['verify' => ! app()->environment('local')])
                ->get($url);

            if ($response->successful()) {
                $current = $response->json('current');
                if (! is_array($current)) {
                    $current = $response->json();
                }

                $gold24 = $this->parsePrice($current['geram24']['p'] ?? null);
                $gold18 = $this->parsePrice($current['geram18']['p'] ?? null);
                $coin = $this->parsePrice($current['sekeb']['p'] ?? null);

                if ($gold24 !== null && $gold18 !== null) {
                    $data = [
                        'gold_24' => $gold24,
                        'gold_18' => $gold18,
                        'coin' => $coin,
                        'updated_at' => is_string($current['geram24']['ts'] ?? null)
                            ? $current['geram24']['ts']
                            : now()->toIso8601String(),
                    ];

                    Cache::put(self::CACHE_KEY, $data, now()->addMinutes(self::CACHE_MINUTES));
                    Cache::forever(self::LAST_KNOWN_KEY, $data);

                    return $data;
                }
            }
        } catch (\Throwable $exception) {
            Log::warning('Could not fetch gold prices from API.', [
                'url' => $url,
                'error' => $exception->getMessage(),
            ]);
        }

        $lastKnown = Cache::get(self::LAST_KNOWN_KEY);

        return is_array($lastKnown) && isset($lastKnown['gold_24'], $lastKnown['gold_18'])
            ? $lastKnown
            : null;
    }

    /**
     * Final product price in rial using the latest gold price from the API.
     */
    public function productPrice(GoldProduct $product): ?int
    {
        $prices = $this->latest();
        if (! is_array($prices)) {
            return null;
        }

        $perGram = match ((int) $product->purity) {
            999 => $prices['gold_24'] ?? null,
            750 => $prices['gold_18'] ?? null,
            default => null,
        };
        $weight = (float) $product->weight;

        if ($perGram === null || $weight <= 0) {
            return null;
        }

        $goldValue = $weight * $perGram;
        $workValue = (float) ($product->workmanship_value ?? 0);
        $workmanship = match ($product->workmanship_type) {
            'per_gram' => $weight * $workValue,
            'fixed' => $workValue,
            default => $goldValue * $workValue / 100,
        };
        $tax = ($goldValue + $workmanship) * ((float) ($product->tax_percent ?? 0)) / 100;
        $saleProfit = (float) ($product->sale_profit ?? 0);
        $accessories = (float) ($product->accessories ?? 0);

        return (int) round($goldValue + $workmanship + $tax + $saleProfit + $accessories);
    }

    private function parsePrice(mixed $value): ?int
    {
        if (! is_string($value) && ! is_numeric($value)) {
            return null;
        }

        $normalized = str_replace([',', ' ', '٬', '،'], '', (string) $value);

        if (! is_numeric($normalized)) {
            return null;
        }

        $price = (float) $normalized;

        return $price > 0 ? (int) round($price) : null;
    }
}
