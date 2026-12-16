<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\StoreResource;
use App\Models\Store;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class StoreController extends Controller
{
    use AuthorizesRequests;

    public function index(Request $request): AnonymousResourceCollection
    {
        $stores = Store::query()
            ->with(['customer', 'project', 'modules'])
            ->forCustomer($request->user())
            ->latest()
            ->paginate(min(max((int) $request->query('per_page', 10), 1), 50))
            ->withQueryString();

        return StoreResource::collection($stores);
    }

    public function show(Request $request, Store $store): JsonResponse
    {
        $this->authorize('view', $store);

        return response()->json([
            'data' => new StoreResource($store->load(['customer', 'project', 'domains', 'modules'])),
        ]);
    }
}
