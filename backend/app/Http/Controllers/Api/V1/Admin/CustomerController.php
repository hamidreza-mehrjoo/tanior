<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Enums\WebsiteRequestStatus;
use App\Http\Controllers\Controller;
use App\Http\Resources\AdminWebsiteRequestResource;
use App\Http\Resources\CustomerResource;
use App\Models\User;
use App\Models\WebsiteRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class CustomerController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $search = trim((string) $request->query('search', ''));

        $customers = User::query()
            ->where('role', 'customer')
            ->withCount('websiteRequests')
            ->when($search !== '', function ($query) use ($search) {
                $like = '%'.$search.'%';
                $query->where(function ($inner) use ($like) {
                    $inner->whereLike('first_name', $like)
                        ->orWhereLike('last_name', $like)
                        ->orWhereLike('username', $like)
                        ->orWhereLike('mobile', $like)
                        ->orWhereLike('email', $like);
                });
            })
            ->latest()
            ->paginate($this->perPage($request))
            ->withQueryString();

        return CustomerResource::collection($customers);
    }

    public function show(User $customer): JsonResponse
    {
        abort_unless($customer->isCustomer(), 404);

        $counts = $customer->websiteRequests()
            ->selectRaw('status, count(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status');

        $byStatus = [];
        foreach (WebsiteRequestStatus::cases() as $status) {
            $byStatus[$status->value] = (int) ($counts[$status->value] ?? 0);
        }

        $requests = $customer->websiteRequests()
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return response()->json([
            'data' => [
                'customer' => new CustomerResource($customer->loadCount('websiteRequests')),
                'stats' => [
                    'total' => array_sum($byStatus),
                    'pending' => $byStatus['pending'],
                    'reviewing' => $byStatus['reviewing'],
                    'accepted' => $byStatus['accepted'],
                    'rejected' => $byStatus['rejected'],
                    'in_progress' => $byStatus['in_progress'],
                    'completed' => $byStatus['completed'],
                ],
                'requests' => [
                    'data' => AdminWebsiteRequestResource::collection($requests->items()),
                    'meta' => [
                        'current_page' => $requests->currentPage(),
                        'last_page' => $requests->lastPage(),
                        'per_page' => $requests->perPage(),
                        'total' => $requests->total(),
                    ],
                ],
            ],
        ]);
    }

    private function perPage(Request $request): int
    {
        return min(max((int) $request->query('per_page', 10), 1), 50);
    }
}
