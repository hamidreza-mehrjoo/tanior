<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\WebsiteRequestStatus;
use App\Http\Controllers\Controller;
use App\Http\Resources\WebsiteRequestResource;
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
            ->forUser($user)
            ->latest()
            ->limit(5)
            ->get();

        return response()->json([
            'data' => [
                'stats' => [
                    'total' => array_sum($byStatus),
                    'pending' => $byStatus['pending'],
                    'reviewing' => $byStatus['reviewing'],
                    'accepted' => $byStatus['accepted'],
                    'rejected' => $byStatus['rejected'],
                    'in_progress' => $byStatus['in_progress'],
                    'completed' => $byStatus['completed'],
                    'active' => $byStatus['pending'] + $byStatus['reviewing'] + $byStatus['in_progress'],
                ],
                'recent_requests' => WebsiteRequestResource::collection($recent),
            ],
        ]);
    }
}
