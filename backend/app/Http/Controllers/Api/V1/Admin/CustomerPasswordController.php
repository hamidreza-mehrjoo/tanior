<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CustomerPasswordController extends Controller
{
    public function show(Request $request, User $customer): JsonResponse
    {
        abort_unless($customer->isCustomer(), 404);

        $generated = fake()->regexify('[A-Za-z0-9]{20}');

        return response()->json([
            'data' => [
                'username' => $customer->username,
                'display_name' => $customer->full_name,
                'generated_password' => $generated,
            ],
            'meta' => ['message' => 'رمز عبور قبلی مشترکی در دسترس نیست. پسورد جدید تولید شد.'],
        ]);
    }
}
