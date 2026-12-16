<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CustomerPenaltiesController extends Controller
{
    public function index(Request $request, User $customer): JsonResponse
    {
        abort_unless($customer->isCustomer(), 404);

        return response()->json([
            'data' => $customer->when($customer->is_active === false, [
                'is_active' => false,
                'reason' => 'حساب موقتاً غیرفعال میشود.',
            ]),
            'meta' => ['message' => 'مشتری فعال است.'],
        ]);
    }
}
