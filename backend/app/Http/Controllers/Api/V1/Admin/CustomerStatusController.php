<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CustomerStatusController extends Controller
{
    public function update(Request $request, User $customer): JsonResponse
    {
        abort_unless($customer->isCustomer(), 404);

        $request->validate([
            'is_active' => ['required', 'boolean'],
        ]);

        $customer->update(['is_active' => (bool) $request->boolean('is_active')]);

        $message = $customer->is_active ? 'حساب مشتری فعال شد.' : 'حساب مشتری غیرفعال شد.';

        return response()->json([
            'message' => $message,
            'data' => $customer->fresh(),
        ]);
    }
}
