<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class CustomerPasswordController extends Controller
{
    /**
     * Create a new password for the customer and return it once to the admin.
     */
    public function generate(Request $request, User $customer): JsonResponse
    {
        abort_unless($customer->isCustomer(), 404);

        $password = Str::password(12, letters: true, numbers: true, symbols: false);

        $customer->update(['password' => $password]);

        return response()->json([
            'message' => 'گذرواژه جدید مشتری ساخته شد. آن را کپی کنید؛ بعد از بستن این پیام دوباره نمایش داده نمی‌شود.',
            'data' => [
                'username' => $customer->username,
                'password' => $password,
            ],
        ]);
    }
}
