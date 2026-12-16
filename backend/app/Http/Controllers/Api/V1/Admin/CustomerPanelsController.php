<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;

class CustomerPanelsController extends Controller
{
    public function index(User $customer): JsonResponse
    {
        abort_unless($customer->isCustomer(), 404);
        return response()->json(['data' => ['panels' => ['main_panel' => ['label' => 'حساب مشتری', 'status' => 'available'], 'admin_panels' => ['label'=>'پنل اداری', 'status'=>'available'],]]]);
    }
}
