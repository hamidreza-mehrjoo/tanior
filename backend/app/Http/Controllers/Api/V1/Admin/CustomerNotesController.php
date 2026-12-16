<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CustomerNotesController extends Controller
{
    public function index(Request $request, User $customer): JsonResponse
    {
        abort_unless($customer->isCustomer(), 404);

        return response()->json([
            'data' => $customer->admin_notes,
        ]);
    }

    public function store(Request $request, User $customer): JsonResponse
    {
        abort_unless($customer->isCustomer(), 404);

        $request->validate([
            'note' => ['required', 'string', 'max:2000'],
        ]);

        $entry = '['.now()->format('Y-m-d H:i').'] '.$request->string('note')->toString();

        $customer->forceFill([
            'admin_notes' => trim(($customer->admin_notes ? $customer->admin_notes."\n" : '').$entry),
        ])->save();

        return response()->json([
            'message' => 'یادداشت داخلی ثبت شد.',
            'data' => new AdminCustomerResource($customer->fresh()),
        ]);
    }
}
