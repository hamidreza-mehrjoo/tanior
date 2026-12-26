<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Services\GoldPriceService;
use Illuminate\Http\JsonResponse;

class GoldPriceController extends Controller
{
    public function __invoke(GoldPriceService $prices): JsonResponse
    {
        return response()->json([
            'data' => $prices->latest(),
        ]);
    }
}
