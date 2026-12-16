<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Enums\InvoiceStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\Admin\StoreInvoiceRequest;
use App\Http\Resources\InvoiceResource;
use App\Models\Invoice;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class CustomerInvoiceController extends Controller
{
    public function index(Request $request, User $customer): JsonResponse
    {
        abort_unless($customer->isCustomer(), 404);

        $invoices = $customer->invoices()
            ->with('items')
            ->latest()
            ->get();

        return response()->json([
            'data' => InvoiceResource::collection($invoices),
        ]);
    }

    public function store(StoreInvoiceRequest $request, User $customer): JsonResponse
    {
        abort_unless($customer->isCustomer(), 404);

        $data = $request->validated();
        $items = $data['items'];
        unset($data['items']);

        $invoice = $customer->invoices()->create([
            ...$data,
            'number' => $this->newNumber(),
            'total_amount' => array_sum(array_column($items, 'amount')),
        ]);

        foreach ($items as $item) {
            $invoice->items()->create([
                'title' => $item['title'],
                'subject' => $item['subject'] ?? null,
                'type' => $item['type'] ?? null,
                'start_date' => $item['start_date'] ?? null,
                'end_date' => $item['end_date'] ?? null,
                'amount' => (int) $item['amount'],
            ]);
        }

        return response()->json([
            'message' => 'فاکتور برای مشتری ثبت شد.',
            'data' => new InvoiceResource($invoice->load('items')),
        ], 201);
    }

    public function updateStatus(Request $request, User $customer, Invoice $invoice): JsonResponse
    {
        abort_unless($customer->isCustomer(), 404);
        abort_unless($invoice->user_id === $customer->id, 404);

        $request->validate([
            'status' => ['required', Rule::enum(InvoiceStatus::class)],
        ], [
            'status.required' => 'وضعیت فاکتور را انتخاب کنید.',
            'status.enum' => 'وضعیت فاکتور معتبر نیست.',
        ]);

        $invoice->update(['status' => $request->string('status')->toString()]);

        return response()->json([
            'message' => 'وضعیت فاکتور به «'.$invoice->status->label().'» تغییر کرد.',
            'data' => new InvoiceResource($invoice->fresh()->load('items')),
        ]);
    }

    public function destroy(User $customer, Invoice $invoice): JsonResponse
    {
        abort_unless($customer->isCustomer(), 404);
        abort_unless($invoice->user_id === $customer->id, 404);

        $invoice->delete();

        return response()->json(['message' => 'فاکتور حذف شد.']);
    }

    private function newNumber(): string
    {
        do {
            $number = (string) random_int(10000000, 99999999);
        } while (Invoice::query()->where('number', $number)->exists());

        return $number;
    }
}
