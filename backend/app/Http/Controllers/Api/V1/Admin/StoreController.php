<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Enums\StoreStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\Admin\StoreStoreRequest;
use App\Http\Requests\Api\V1\Admin\UpdateStoreRequest;
use App\Http\Resources\StoreResource;
use App\Models\Store;
use App\Models\StoreDomain;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;

class StoreController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $search = trim((string) $request->query('search', ''));
        $status = (string) $request->query('status', '');
        $customerId = (int) $request->query('customer_id', 0);

        $stores = Store::query()
            ->with(['customer', 'project'])
            ->when(StoreStatus::tryFrom($status), fn ($query, $value) => $query->where('status', $value))
            ->when($customerId > 0, fn ($query, $value) => $query->where('customer_id', $value))
            ->when($search !== '', function ($query) use ($search) {
                $like = '%'.$search.'%';
                $query->where(function ($inner) use ($like) {
                    $inner->whereLike('name', $like)
                        ->orWhereLike('slug', $like)
                        ->orWhereLike('primary_domain', $like)
                        ->orWhereHas('customer', function ($owner) use ($like) {
                            $owner->whereLike('first_name', $like)
                                ->orWhereLike('last_name', $like)
                                ->orWhereLike('username', $like)
                                ->orWhereLike('mobile', $like);
                        });
                });
            })
            ->latest()
            ->paginate($this->perPage($request))
            ->withQueryString();

        return StoreResource::collection($stores);
    }

    public function store(StoreStoreRequest $request): JsonResponse
    {
        $data = $request->validated();
        $data['status'] = $data['status'] ?? StoreStatus::Active->value;

        $store = DB::transaction(function () use ($data, $request) {
            $domain = $data['primary_domain'] ?? null;
            unset($data['primary_domain']);

            $store = Store::query()->create($data);

            if ($domain) {
                $store->domains()->create([
                    'domain' => $domain,
                    'type' => 'custom',
                    'is_primary' => true,
                ]);
                $store->update(['primary_domain' => $domain]);
            }

            // No module is assigned automatically when a store is created.
            return $store;
        });

        return response()->json([
            'message' => 'وب‌سایت ساخته شد.',
            'data' => new StoreResource($store->fresh()->load(['customer', 'project', 'domains', 'modules'])),
        ], 201);
    }

    public function show(Store $store): JsonResponse
    {
        $store->load(['customer', 'project', 'domains', 'modules']);

        return response()->json([
            'data' => new StoreResource($store),
        ]);
    }

    public function update(UpdateStoreRequest $request, Store $store): JsonResponse
    {
        $data = $request->validated();
        $hasDomain = array_key_exists('primary_domain', $data);
        $domain = $data['primary_domain'] ?? null;
        unset($data['primary_domain']);

        DB::transaction(function () use ($store, $data, $hasDomain, $domain) {
            $store->update($data);

            if ($hasDomain) {
                $store->domains()->where('is_primary', true)->where('type', 'custom')->where('domain', '!=', (string) $domain)->delete();

                if ($domain) {
                    StoreDomain::query()->updateOrCreate(
                        ['domain' => $domain],
                        ['store_id' => $store->id, 'type' => 'custom', 'is_primary' => true],
                    );
                }

                $store->update(['primary_domain' => $domain]);
            }
        });

        return response()->json([
            'message' => 'وب‌سایت به‌روزرسانی شد.',
            'data' => new StoreResource($store->fresh()->load(['customer', 'project', 'domains', 'modules'])),
        ]);
    }

    private function perPage(Request $request): int
    {
        return min(max((int) $request->query('per_page', 10), 1), 50);
    }
}
