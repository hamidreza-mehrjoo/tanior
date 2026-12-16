<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\WebsiteRequestStatus;
use App\Http\Controllers\Controller;
use App\Http\Resources\WebsiteRequestResource;
use App\Models\Project;
use App\Models\Store;
use App\Models\WebsiteRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function summary(Request $request): JsonResponse
    {
        $user = $request->user();

        $counts = WebsiteRequest::query()
            ->forUser($user)
            ->selectRaw('status, count(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status');

        $byStatus = [];
        foreach (WebsiteRequestStatus::cases() as $status) {
            $byStatus[$status->value] = (int) ($counts[$status->value] ?? 0);
        }

        $recent = WebsiteRequest::query()
            ->with('contacts')
            ->forUser($user)
            ->latest()
            ->limit(5)
            ->get();

        return response()->json([
            'data' => [
                'stats' => [
                    'total' => array_sum($byStatus),
                    'pending_review' => $byStatus['pending_review'],
                    'under_review' => $byStatus['under_review'],
                    'reviewed' => $byStatus['reviewed'],
                    'approved' => $byStatus['approved'],
                    'rejected' => $byStatus['rejected'],
                    'cancelled' => $byStatus['cancelled'],
                    'active' => $byStatus['pending_review'] + $byStatus['under_review'] + $byStatus['reviewed'],
                    'projects' => Project::query()->forCustomer($user)->count(),
                    'stores' => Store::query()->forCustomer($user)->count(),
                ],
                'recent_requests' => WebsiteRequestResource::collection($recent),
            ],
        ]);
    }
}
