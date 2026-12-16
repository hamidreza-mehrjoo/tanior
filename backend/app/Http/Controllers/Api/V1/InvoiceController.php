<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\InvoiceStatus;
use App\Http\Controllers\Controller;
use App\Http\Resources\InvoiceResource;
use App\Models\Invoice;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class InvoiceController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $invoices = Invoice::query()
            ->forUser($request->user())
            ->with('items')
            ->latest()
            ->get();

        $counts = ['all' => $invoices->count()];
        foreach (InvoiceStatus::cases() as $status) {
            $counts[$status->value] = $invoices->where('status', $status)->count();
        }

        return response()->json([
            'data' => InvoiceResource::collection($invoices),
            'meta' => ['counts' => $counts],
        ]);
    }
}
